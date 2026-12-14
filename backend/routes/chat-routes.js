/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/chat-routes.js
 * 创建时间：2026-12-14
 * 说明：AI 智能客服接口（评分项「LLM 调用」）——
 *       1. 服务端调用大模型（OpenAI 兼容协议），密钥只存在 backend/.env，前端不可见
 *       2. 以本站电影/图书数据作为对话上下文，回答与站点内容相关的问题
 *       3. 未配置密钥或调用失败时，降级为基于数据库的本地规则回复，保证功能始终可运行
 *       路径：POST /api/chat/ai
 */
const express = require('express');
const zhaoConfig = require('../config');
const { zhaoGetDb } = require('../db/database');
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

/** 本地降级回复：未配置大模型密钥时可用，基于数据库关键词匹配 */
function zhaoLocalReply(message, context) {
  const text = String(message || '').trim();
  if (!text) {
    return '请输入你想咨询的问题，例如「推荐几部高分电影」或「怎么收藏」。';
  }
  if (/收藏/.test(text)) {
    return '登录后在电影或图书详情页点击右上角「收藏」按钮即可加入我的收藏，个人中心可以随时查看和管理。';
  }
  if (/注册|账号|登录/.test(text)) {
    return '点击页面右上角「登录 / 注册」即可。注册需要填写以字母开头的用户名和同时包含字母与数字的密码；登录时需要输入图形验证码。';
  }
  if (/评分|打分|评论/.test(text)) {
    return '在详情页底部可以给条目打分并发表短评，评分区间为 1 到 5 星，短评内容不少于 5 个字。';
  }
  if (/后台|管理/.test(text)) {
    return '后台管理入口在页脚「后台管理」，可管理电影、图书、用户三个实体，并查看仪表盘统计图表，需登录后访问。';
  }
  const hitMovie = context.movies.find((item) => text.includes(item.title) || text.includes(item.genres));
  if (hitMovie) {
    return `《${hitMovie.title}》是 ${hitMovie.year} 年由 ${hitMovie.director} 执导的${hitMovie.genres}作品，站内评分 ${hitMovie.rating} 分，你可以在电影详情页查看简介与短评。`;
  }
  const hitBook = context.books.find((item) => text.includes(item.title) || text.includes(item.author));
  if (hitBook) {
    return `《${hitBook.title}》作者是${hitBook.author}，站内评分 ${hitBook.rating} 分，详情页可以查看内容简介。`;
  }
  if (/图书|书/.test(text)) {
    const names = context.books.slice(0, 3).map((item) => `《${item.title}》`).join('、');
    return `为你推荐本站高分图书：${names}。想看高分电影也可以试试《${context.movies[0].title}》。`;
  }
  if (/推荐|看什么|读什么/.test(text)) {
    const names = context.movies.slice(0, 3).map((item) => `《${item.title}》`).join('、');
    return `为你推荐本站高分作品：${names}。想看图书的话可以试试《${context.books[0].title}》。`;
  }
  return `我是站内智能助手，可以帮你查电影、找图书、了解评分与收藏功能。当前推荐：《${context.movies[0].title}》《${context.books[0].title}》。`;
}

/** 调用大模型（OpenAI 兼容接口） */
async function zhaoCallLlm(message, history, context) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${zhaoConfig.llm.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${zhaoConfig.llm.apiKey}`
      },
      body: JSON.stringify({
        model: zhaoConfig.llm.model,
        temperature: 0.7,
        max_tokens: 500,
        messages: [
          {
            role: 'system',
            content: `你是「豆瓣电影图书」模仿站点的智能客服，回答简洁友好，不超过 120 字，只回答与本网站电影、图书、评分、收藏、账号相关的问题。可用信息：${context.text}`
          },
          ...history,
          { role: 'user', content: message }
        ]
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`大模型接口返回 ${response.status}`);
    }
    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
      throw new Error('大模型返回内容为空');
    }
    return String(reply).trim();
  } finally {
    clearTimeout(timer);
  }
}

/** AI 对话入口 */
router.post('/ai', async (req, res) => {
  const message = String((req.body || {}).message || '').trim();
  const rawHistory = Array.isArray((req.body || {}).history) ? req.body.history : [];
  if (!message) {
    return zhaoSendFail(res, '请输入你的问题');
  }

  const context = zhaoBuildContext();
  const history = rawHistory
    .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && item.content)
    .slice(-6)
    .map((item) => ({ role: item.role, content: String(item.content).slice(0, 500) }));

  if (!zhaoConfig.llm.apiKey) {
    return zhaoSendOk(res, { reply: zhaoLocalReply(message, context), source: 'local', model: '本地规则回复' });
  }

  try {
    const reply = await zhaoCallLlm(message, history, context);
    return zhaoSendOk(res, { reply, source: 'llm', model: zhaoConfig.llm.model });
  } catch (error) {
    return zhaoSendOk(res, {
      reply: zhaoLocalReply(message, context),
      source: 'local',
      model: '本地规则回复',
      notice: `大模型调用失败，已使用本地回复：${error.message}`
    });
  }
});

module.exports = router;
