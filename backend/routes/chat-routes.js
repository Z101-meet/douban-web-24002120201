/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/chat-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 智能客服接口（评分项「LLM 调用」）——
 *       1. 服务端调用大模型（OpenAI 兼容协议），密钥只存在 backend/.env，前端不可见
 *       2. 以本站电影/图书数据作为对话上下文，回答与站点内容相关的问题
 *       3. 未配置密钥或调用失败时，降级为「站内检索问答」：先做意图识别，再用真实 SQL 查询
 *          数据库组织回答（不是固定话术），保证没有密钥时功能同样可用且回答与站内数据一致
 *       4. 支持前端按 modelId 切换模型（GET /api/chat/models 返回可用模型，不含密钥）
 *       5. 发送给大模型与接收自大模型的数据均打印到后端控制台
 *       路径：POST /api/chat/ai、GET /api/chat/models
 */
const express = require('express');
const zhaoConfig = require('../config');
const { zhaoGetDb } = require('../db/database');
const { zhaoChatCompletion } = require('../utils/llm');
const { zhaoCacheKey, zhaoCacheGet, zhaoCacheSet } = require('../utils/llm-cache');
const { zhaoSendOk, zhaoSendFail } = require('../utils/response');

const router = express.Router();

/** 组装站点上下文：高分电影与图书，作为大模型回答依据 */
function zhaoBuildContext() {
  const db = zhaoGetDb();
  const movies = db
    .prepare('SELECT title, director, year, genres, rating FROM zhao_movies ORDER BY rating DESC LIMIT 8')
    .all();
  const books = db
    .prepare('SELECT title, author, rating FROM zhao_books ORDER BY rating DESC LIMIT 6')
    .all();
  const movieText = movies.map((item) => `《${item.title}》（${item.year}，${item.director}导演，${item.genres}，评分${item.rating}）`).join('；');
  const bookText = books.map((item) => `《${item.title}》（${item.author}，评分${item.rating}）`).join('；');
  return { movies, books, text: `本站高分电影：${movieText}。本站高分图书：${bookText}。` };
}

/** 站内检索：按类型推荐 */
function zhaoQueryByGenre(db, genre) {
  return db
    .prepare('SELECT title, year, director, genres, rating FROM zhao_movies WHERE genres LIKE ? ORDER BY rating DESC LIMIT 3')
    .all(`%${genre}%`);
}

/** 站内检索：按关键词找电影（标题 / 导演 / 演员） */
function zhaoQueryMovie(db, keyword) {
  const like = `%${keyword}%`;
  return db
    .prepare('SELECT * FROM zhao_movies WHERE title LIKE ? OR director LIKE ? OR actors LIKE ? ORDER BY rating DESC LIMIT 1')
    .get(like, like, like);
}

/** 站内检索：按关键词找图书（书名 / 作者） */
function zhaoQueryBook(db, keyword) {
  const like = `%${keyword}%`;
  return db
    .prepare('SELECT * FROM zhao_books WHERE title LIKE ? OR author LIKE ? ORDER BY rating DESC LIMIT 1')
    .get(like, like);
}

/** 站内检索：某个电影条目的一句话详解（带短评数与收藏数） */
function zhaoMovieBrief(db, movie) {
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE movie_id = ?').get(movie.movie_id).c;
  const favCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites WHERE movie_id = ?').get(movie.movie_id).c;
  return `《${movie.title}》${movie.year} 年，${movie.director} 导演，${movie.genres}，站内评分 ${movie.rating} 分，已有 ${reviewCount} 条短评、${favCount} 人收藏。`;
}

/** 站内检索：某个图书条目的一句话详解 */
function zhaoBookBrief(db, book) {
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE book_id = ?').get(book.book_id).c;
  return `《${book.title}》作者 ${book.author}，${book.publisher || ''} 出版，站内评分 ${book.rating} 分，已有 ${reviewCount} 条短评。`;
}

/**
 * 本地检索问答：未配置大模型密钥时使用。
 * 与固定话术不同，这里会用真实 SQL 检索数据库后组织回答，
 * 保证没有密钥时功能依然可用、且回答内容与站内数据一致。
 */
function zhaoLocalReply(message, context) {
  const db = zhaoGetDb();
  const text = String(message || '').trim();
  if (!text) {
    return '请输入你想咨询的问题，例如「推荐几部高分电影」「有哪些科幻片」「《霸王别姬》评分多少」。';
  }

  // 1. 站点功能类问题
  if (/收藏/.test(text)) {
    return '登录后在电影或图书详情页点击「加入收藏」即可，个人中心可以查看和取消收藏。';
  }
  if (/想看|在看|看过|想读|在读|读过|标记/.test(text)) {
    return '详情页「加入收藏」下方有想看 / 在看 / 看过三个按钮（图书为想读 / 在读 / 读过），登录后点击即可标记，再点一次取消。';
  }
  if (/注册|账号|登录|验证码/.test(text)) {
    return '点击右上角「登录 / 注册」即可。注册要求用户名以字母开头，密码同时含字母与数字；登录需要填写图形验证码，验证码 120 秒内有效。';
  }
  if (/评分分布|分布|几星|打几分/.test(text)) {
    return '详情页「评分分布」会列出 5 星到 1 星各自的人数与占比，数据由短评表实时统计，偏低分条目的分布会和均分一起变化。';
  }
  if (/短评|评论|影评|打分/.test(text) && !/多少|几条|统计|数量/.test(text)) {
    return '在详情页点「写短评」，选择 1–5 星并写不少于 5 个字即可发表；每条短评下方有「有用」按钮，右上角显示发表时间。';
  }
  if (/后台|管理|仪表盘|图表/.test(text)) {
    const stat = db.prepare('SELECT (SELECT COUNT(*) FROM zhao_movies) AS m, (SELECT COUNT(*) FROM zhao_books) AS b').get();
    return `页脚「后台管理」可进入后台，电影 ${stat.m} 部、图书 ${stat.b} 本、用户三个实体都支持增删改查、搜索与分页，仪表盘图表由统计接口真实数据驱动。`;
  }
  if (/音乐|原声|同城|活动|小组|频道/.test(text)) {
    return '顶部频道有读书、电影、音乐、同城、小组：音乐是按电影评分排的影视原声榜，同城是线下观影会与读书会（可按城市筛选），小组是讨论组与最新话题。';
  }
  if (/广播|动态|友邻/.test(text)) {
    const total = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews').get().c;
    return `首页「友邻广播」把短评、观看标记、收藏合成一条时间流，按时间倒序展示并可「换一批」翻页，目前站内已有 ${total} 条短评参与时间流。`;
  }
  if (/数据|多少|统计|数量/.test(text)) {
    const stat = db
      .prepare('SELECT (SELECT COUNT(*) FROM zhao_movies) AS m, (SELECT COUNT(*) FROM zhao_books) AS b, (SELECT COUNT(*) FROM zhao_reviews) AS r, (SELECT COUNT(*) FROM zhao_users) AS u')
      .get();
    return `站内目前收录 ${stat.m} 部电影、${stat.b} 本图书，累计 ${stat.r} 条短评、${stat.u} 位注册用户，数据均来自 SQLite 真实数据库。`;
  }

  // 2. 类型 / 年份 / 排行榜等检索类问题
  const genreHit = ['剧情', '科幻', '动画', '犯罪', '爱情', '悬疑', '喜剧', '动作', '奇幻', '冒险', '纪录片', '恐怖', '战争', '家庭', '历史'].find((genre) => text.includes(genre));
  if (genreHit) {
    const list = zhaoQueryByGenre(db, genreHit);
    if (list.length) {
      const names = list.map((item) => `《${item.title}》（${item.rating} 分）`).join('、');
      return `站内 ${genreHit}类高分电影有：${names}。点片名可进入详情页看简介、短评和剧照。`;
    }
  }

  const yearHit = text.match(/(19|20)\d{2}/);
  if (yearHit) {
    const list = db
      .prepare('SELECT title, rating FROM zhao_movies WHERE year = ? ORDER BY rating DESC LIMIT 3')
      .all(Number(yearHit[0]));
    if (list.length) {
      return `${yearHit[0]} 年的作品有：${list.map((item) => `《${item.title}》（${item.rating} 分）`).join('、')}。`;
    }
    return `站内暂时没有收录 ${yearHit[0]} 年的作品，可以试试按类型搜索，例如「有哪些科幻片」。`;
  }

  if (/最新|最近|刚上|新片/.test(text)) {
    const list = db.prepare('SELECT title, rating, created_at FROM zhao_movies ORDER BY created_at DESC, movie_id DESC LIMIT 3').all();
    return `最近收录的电影是：${list.map((item) => `《${item.title}》`).join('、')}，在电影列表页把排序切换为「最新」即可看到全部。`;
  }

  if (/热门|热度|人数最多|最多人|最多评价/.test(text)) {
    const list = db.prepare('SELECT title, rating, rating_count FROM zhao_movies ORDER BY rating_count DESC LIMIT 3').all();
    return `评价人数最多的是：${list.map((item) => `《${item.title}》（${item.rating_count} 人评价）`).join('、')}。`;
  }

  if (/高分|最好|推荐|看什么|读什么/.test(text)) {
    const movies = context.movies.slice(0, 3).map((item) => `《${item.title}》（${item.rating} 分）`).join('、');
    const books = context.books.slice(0, 3).map((item) => `《${item.title}》（${item.rating} 分）`).join('、');
    return `站内高分电影：${movies}；高分图书：${books}。`;
  }

  // 3. 具体条目：先按完整问题里的书名号取关键词，再做模糊匹配
  const quoted = text.match(/《([^》]{1,20})》/);
  const guess = quoted ? quoted[1] : text.replace(/[，。？！、\s]|推荐|怎么样|好看吗|评分|多少|是谁|导演|作者/g, '');
  if (guess) {
    const movie = zhaoQueryMovie(db, guess.slice(0, 12));
    if (movie) {
      return zhaoMovieBrief(db, movie);
    }
    const book = zhaoQueryBook(db, guess.slice(0, 12));
    if (book) {
      return zhaoBookBrief(db, book);
    }
  }

  if (/图书|书/.test(text)) {
    return `站内高分图书：${context.books.slice(0, 3).map((item) => `《${item.title}》`).join('、')}。想找某本书可以直接说书名或作者名。`;
  }

  // 4. 兜底：给出真实统计并引导提问
  const stat = db
    .prepare('SELECT (SELECT COUNT(*) FROM zhao_movies) AS m, (SELECT COUNT(*) FROM zhao_books) AS b, (SELECT COUNT(*) FROM zhao_reviews) AS r')
    .get();
  return `我可以查站内 ${stat.m} 部电影与 ${stat.b} 本图书的数据。试试问「推荐几部科幻片」「《霸王别姬》评分多少」「怎么标记看过」「站内有多少条短评」。`;
}

/** 可用模型列表（不下发密钥，只给 id 与名称供前端切换） */
router.get('/models', (req, res) => {
  const list = zhaoConfig.llm.providers.map((item) => ({
    id: item.id,
    label: item.label,
    model: item.model,
    available: Boolean(item.apiKey)
  }));
  zhaoSendOk(res, { list, default: list.length ? list[0].id : '' });
});

/** AI 对话入口 */
router.post('/ai', async (req, res) => {
  const body = req.body || {};
  const message = String(body.message || '').trim();
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  if (!message) {
    return zhaoSendFail(res, '请输入你的问题');
  }

  const context = zhaoBuildContext();
  const history = rawHistory
    .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && item.content)
    .slice(-6)
    .map((item) => ({ role: item.role, content: String(item.content).slice(0, 500) }));

  const provider = zhaoConfig.llm.pick(body.modelId);

  if (!provider || !provider.apiKey) {
    console.log('[AI 降级] 未配置大模型密钥，使用站内检索问答');
    return zhaoSendOk(res, { reply: zhaoLocalReply(message, context), source: 'local', model: '站内检索问答', modelId: '', cached: false });
  }

  // 单轮提问走缓存，多轮对话（带上下文）不缓存
  const cacheKey = history.length === 0 ? zhaoCacheKey(['chat', provider.id, message]) : '';
  if (cacheKey) {
    const cached = zhaoCacheGet(cacheKey);
    if (cached) {
      console.log(`[AI 缓存] 智能问答命中缓存：${message}`);
      return zhaoSendOk(res, { ...cached, cached: true });
    }
  }

  const messages = [
    {
      role: 'system',
      content: `你是「豆瓣电影图书」模仿站点的智能客服，回答简洁友好，不超过 150 字，优先回答与本网站电影、图书、评分、收藏、账号相关的问题。可用信息：${context.text}`
    },
    ...history,
    { role: 'user', content: message }
  ];

  try {
    const result = await zhaoChatCompletion(provider, messages, { tag: '智能客服', maxTokens: 500 });
    const payload = { reply: result.reply, source: 'llm', model: result.model, modelId: provider.id };
    if (cacheKey) {
      zhaoCacheSet(cacheKey, payload);
    }
    return zhaoSendOk(res, { ...payload, cached: false });
  } catch (error) {
    console.error('[AI 降级] 大模型调用失败，改用站内检索：', error.message);
    return zhaoSendOk(res, {
      reply: zhaoLocalReply(message, context),
      source: 'local',
      model: '站内检索问答',
      modelId: '',
      cached: false,
      notice: `大模型调用失败，已使用站内检索回答：${error.message}`
    });
  }
});

module.exports = router;
