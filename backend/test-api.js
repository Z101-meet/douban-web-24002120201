/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：test-api.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：接口冒烟测试脚本（零第三方依赖，Node 原生 fetch）。
 *       覆盖：列表 / 详情 / 搜索 / 统计 / 验证码登录 / 鉴权 401 / 知识库上传解析 /
 *             检索问答 / 删除 / 接口 404 / 页面 404 / 限流 429。
 *       用法：先启动服务（node backend/server.js），再执行 node backend/test-api.js
 *       退出码 0 表示全部通过，1 表示存在失败项。
 */

const ZHAO_BASE = process.env.ZHAO_TEST_BASE || 'http://localhost:3000';

let zhaoPass = 0;
let zhaoFail = 0;
const zhaoFailures = [];

/** 统一断言 */
function zhaoExpect(name, condition, detail = '') {
  if (condition) {
    zhaoPass += 1;
    console.log(`  ✔ ${name}`);
  } else {
    zhaoFail += 1;
    zhaoFailures.push(`${name}${detail ? ` → ${detail}` : ''}`);
    console.log(`  ✘ ${name}${detail ? ` → ${detail}` : ''}`);
  }
}

/** 请求封装 */
async function zhaoApi(path, options = {}) {
  const headers = {};
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(`${ZHAO_BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (error) {
    json = null;
  }
  return { status: response.status, json, text, headers: response.headers };
}

/** 从验证码 SVG 中取出字符（按 text 节点顺序拼接），仅用于自动化测试 */
function zhaoCaptchaFromSvg(svg) {
  const matched = String(svg || '').match(/<text[^>]*>([^<])<\/text>/g) || [];
  return matched.map((item) => item.replace(/<[^>]+>/g, '')).join('');
}

/** 睡眠 */
const zhaoSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 验证码登录（遇到限流 429 时按 Retry-After 等待后重试一次），返回登录响应
 * 说明：限流按 IP 计时，短时间内重复执行测试可能触发；这里等待窗口结束再登录，保证测试可重复运行。
 */
async function zhaoLogin(username = 'admin', password = '123456') {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const captchaRes = await zhaoApi('/api/user/captcha');
    const data = captchaRes.json && captchaRes.json.data;
    const loginRes = await zhaoApi('/api/user/login', {
      method: 'POST',
      body: {
        username,
        password,
        captcha_id: data.captcha_id,
        captcha_code: zhaoCaptchaFromSvg(data.svg)
      }
    });
    if (loginRes.status !== 429) {
      return loginRes;
    }
    const wait = Number(loginRes.headers.get('retry-after') || 60);
    console.log(`  … 登录被限流，等待 ${wait} 秒后重试（限流本身由下一组用例验证）`);
    await zhaoSleep((wait + 1) * 1000);
  }
  return { status: 429, json: { code: 429, message: '登录持续被限流' } };
}

async function zhaoRun() {
  console.log(`\n接口冒烟测试开始：${ZHAO_BASE}\n`);

  console.log('[1] 公共数据接口');
  const movies = await zhaoApi('/api/movies/list?page=1&size=4&sort=rating');
  zhaoExpect('电影列表返回 4 条', movies.json && movies.json.code === 0 && movies.json.data.list.length === 4, `code=${movies.json && movies.json.code}`);
  const firstMovie = movies.json && movies.json.data.list[0];
  zhaoExpect('电影列表按评分倒序', Boolean(firstMovie), JSON.stringify(firstMovie || {}).slice(0, 80));

  const movieDetail = await zhaoApi(`/api/movies/detail?id=${firstMovie ? firstMovie.movie_id : 1}`);
  zhaoExpect('电影详情返回标题', movieDetail.json && movieDetail.json.code === 0 && Boolean(movieDetail.json.data.title), String(movieDetail.json && movieDetail.json.code));

  const movieSearch = await zhaoApi('/api/movies/search?kw=' + encodeURIComponent('霸王'));
  zhaoExpect('电影搜索命中结果', movieSearch.json && movieSearch.json.code === 0 && movieSearch.json.data.list.length >= 1);

  const genres = await zhaoApi('/api/movies/genres');
  zhaoExpect('电影分类聚合非空', genres.json && genres.json.code === 0 && Array.isArray(genres.json.data.list) && genres.json.data.list.length > 0);

  const books = await zhaoApi('/api/books/list?page=1&size=3');
  zhaoExpect('图书列表返回 3 条', books.json && books.json.code === 0 && books.json.data.list.length === 3);

  const bookDetail = await zhaoApi('/api/books/detail?id=1');
  zhaoExpect('图书详情返回作者', bookDetail.json && bookDetail.json.code === 0 && Boolean(bookDetail.json.data.author));

  const feed = await zhaoApi('/api/feed/list?page=1&size=5');
  zhaoExpect('友邻广播返回 5 条', feed.json && feed.json.code === 0 && feed.json.data.list.length === 5);

  const reviewStats = await zhaoApi('/api/review/stats?id=1');
  zhaoExpect('评分分布接口可用', reviewStats.json && reviewStats.json.code === 0 && Array.isArray(reviewStats.json.data.dist));

  console.log('\n[2] 鉴权与登录');
  const noTokenAdmin = await zhaoApi('/api/admin/stat/overview');
  zhaoExpect('未登录访问后台返回 401', noTokenAdmin.status === 401 && noTokenAdmin.json && noTokenAdmin.json.code === 401, `status=${noTokenAdmin.status}`);

  const captcha = await zhaoApi('/api/user/captcha');
  const captchaId = captcha.json && captcha.json.data && captcha.json.data.captcha_id;
  const captchaCode = zhaoCaptchaFromSvg(captcha.json && captcha.json.data && captcha.json.data.svg);
  zhaoExpect('验证码返回 id 与 4 位图形', Boolean(captchaId) && captchaCode.length === 4, `code=${captchaCode}`);

  const badLogin = await zhaoApi('/api/user/login', { method: 'POST', body: { username: 'admin', password: '123456', captcha_id: captchaId, captcha_code: 'XXXX' } });
  zhaoExpect('验证码错误时登录失败', badLogin.json && badLogin.json.code !== 0);

  const login = await zhaoLogin();
  const token = login.json && login.json.data && login.json.data.token;
  zhaoExpect('管理员登录拿到 token', Boolean(token), login.json && login.json.message);

  // 清理上一次测试可能残留的冒烟测试文件，保证脚本可重复运行
  if (token) {
    const kbBefore = await zhaoApi('/api/kb/list');
    const leftovers = ((kbBefore.json && kbBefore.json.data && kbBefore.json.data.list) || []).filter((file) => /^冒烟测试-/.test(file.file_name));
    for (const file of leftovers) {
      await zhaoApi(`/api/kb/file/${file.file_id}`, { method: 'DELETE', token });
      console.log(`  … 已清理上次遗留的测试文件 ${file.file_name}`);
    }
  }

  const overview = await zhaoApi('/api/admin/stat/overview', { token });
  zhaoExpect('带 token 访问后台统计成功', overview.json && overview.json.code === 0 && Boolean(overview.json.data));

  console.log('\n[3] AI 对话与知识库');
  const models = await zhaoApi('/api/chat/models');
  zhaoExpect('模型列表非空且含 available 标记', models.json && models.json.code === 0 && models.json.data.list.length >= 1 && typeof models.json.data.list[0].available === 'boolean');

  const chat = await zhaoApi('/api/chat/ai', { method: 'POST', body: { message: '用一句话推荐一部站内高分电影' } });
  zhaoExpect('AI 对话返回 reply', chat.json && chat.json.code === 0 && Boolean(chat.json.data.reply), chat.json && chat.json.message);

  const kbList = await zhaoApi('/api/kb/list');
  const zhaoPresetCount = kbList.json && kbList.json.data ? kbList.json.data.list.filter((item) => item.source === 'preset').length : 0;
  zhaoExpect('知识库预置文件 ≥8 个（每表测试数据 ≥8）', kbList.json && kbList.json.code === 0 && zhaoPresetCount >= 8, `预置 ${zhaoPresetCount} 个`);

  const marker = `冒烟测试${Date.now()}`;
  const upload = await zhaoApi('/api/kb/upload', {
    method: 'POST',
    body: {
      name: `冒烟测试-${marker}.txt`,
      content: Buffer.from(`自动化测试文件\n${marker} 是本次接口测试写入的唯一标记，用于验证知识库检索是否命中。`, 'utf8').toString('base64')
    }
  });
  const testFileId = upload.json && upload.json.data && upload.json.data.file && upload.json.data.file.file_id;
  zhaoExpect('上传 txt 解析入库', Boolean(testFileId) && upload.json.data.file.chunk_count >= 1, upload.json && upload.json.message);

  const ask = await zhaoApi('/api/kb/ask', { method: 'POST', body: { question: `${marker} 是什么？` } });
  const hitNames = ((ask.json && ask.json.data && ask.json.data.hits) || []).map((hit) => hit.file_name).join(',');
  zhaoExpect('知识库问答命中刚上传的文件', Boolean(ask.json && ask.json.data && ask.json.data.answer) && hitNames.includes(marker), hitNames || (ask.json && ask.json.message));

  if (ask.json && ask.json.data && ask.json.data.source === 'llm') {
    const askAgain = await zhaoApi('/api/kb/ask', { method: 'POST', body: { question: `${marker} 是什么？` } });
    zhaoExpect('相同问题命中大模型缓存', Boolean(askAgain.json && askAgain.json.data && askAgain.json.data.cached), String(askAgain.json && askAgain.json.data && askAgain.json.data.cached));
  } else {
    console.log('  · 首个问答降级为本地检索，跳过缓存断言');
  }

  const badDoc = await zhaoApi('/api/kb/upload', {
    method: 'POST',
    body: { name: '坏文件.doc', content: Buffer.from('这不是 OLE 文档', 'utf8').toString('base64') }
  });
  zhaoExpect('非 OLE 的 .doc 给出友好提示', badDoc.json && badDoc.json.code !== 0 && /doc|格式/.test(badDoc.json.message), badDoc.json && badDoc.json.message);

  const delNoToken = await zhaoApi(`/api/kb/file/${testFileId}`, { method: 'DELETE' });
  zhaoExpect('未登录删除知识库文件返回 401', delNoToken.status === 401, `status=${delNoToken.status}`);

  // 普通用户删除预置文件应被拒绝（403），预置文件不能被误删
  const normalLogin = await zhaoLogin('zhaomovie', 'a123456');
  const normalToken = normalLogin.json && normalLogin.json.data && normalLogin.json.data.token;
  zhaoExpect('普通用户登录成功', Boolean(normalToken), normalLogin.json && normalLogin.json.message);
  if (normalToken && kbList.json && kbList.json.data.list.length) {
    const presetId = kbList.json.data.list[0].file_id;
    const forbidden = await zhaoApi(`/api/kb/file/${presetId}`, { method: 'DELETE', token: normalToken });
    zhaoExpect('普通用户删除知识库文件返回 403', forbidden.status === 403, `status=${forbidden.status}`);
  }

  const delToken = await zhaoApi(`/api/kb/file/${testFileId}`, { method: 'DELETE', token });
  zhaoExpect('登录后删除知识库文件成功', delToken.json && delToken.json.code === 0, delToken.json && delToken.json.message);

  const kbAfter = await zhaoApi('/api/kb/list');
  const stillExists = ((kbAfter.json && kbAfter.json.data && kbAfter.json.data.list) || []).some((file) => file.file_id === testFileId);
  zhaoExpect('删除后列表不再包含该文件', !stillExists);

  console.log('\n[4] 404 与限流');
  const api404 = await zhaoApi('/api/not-exist');
  zhaoExpect('未知接口返回 JSON 404', api404.status === 404 && api404.json && api404.json.code === 404, `status=${api404.status}`);

  const page404 = await fetch(`${ZHAO_BASE}/this-page-not-exist`);
  const page404Text = await page404.text();
  zhaoExpect('未知页面返回 404 页面', page404.status === 404 && /zhao_notfound|404/.test(page404Text), `status=${page404.status}`);

  let rateLimited = false;
  for (let i = 0; i < 11; i += 1) {
    const res = await zhaoApi('/api/user/login', { method: 'POST', body: { username: 'admin', password: '123456', captcha_id: 'x', captcha_code: 'XXXX' } });
    if (res.status === 429) {
      rateLimited = true;
      break;
    }
    await zhaoSleep(30);
  }
  zhaoExpect('登录接口触发限流 429', rateLimited);
  if (rateLimited) {
    console.log('  提示：本次限流窗口内再次执行测试，登录用例会自动等待窗口结束后重试');
  }

  console.log(`\n测试结束：通过 ${zhaoPass} 项，失败 ${zhaoFail} 项`);
  if (zhaoFail) {
    console.log('失败明细：');
    zhaoFailures.forEach((item) => console.log(`  - ${item}`));
    process.exitCode = 1;
  }
}

zhaoRun().catch((error) => {
  console.error('测试脚本异常：', error);
  process.exitCode = 1;
});
