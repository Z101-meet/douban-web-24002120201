/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/admin-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理接口（全部需登录，未登录返回 401）——
 *       1. 仪表盘统计 /api/admin/stat/overview（图表数据真实来自数据库）
 *       2. 电影管理 /api/admin/movies（列表 + 搜索 + 分页 + 新增 + 修改 + 删除）
 *       3. 图书管理 /api/admin/books（同上）
 *       4. 用户管理 /api/admin/users（同上）
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');
const { zhaoRequireAuth } = require('../middleware/auth');
const { zhaoHashPassword } = require('../utils/password');

const router = express.Router();
router.use(zhaoRequireAuth);

function zhaoNow() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/* ---------------- 仪表盘统计 ---------------- */

router.get('/stat/overview', (req, res) => {
  const db = zhaoGetDb();
  const movieCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_movies').get().c;
  const bookCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_books').get().c;
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_users').get().c;
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews').get().c;
  const favoriteCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites').get().c;

  // 电影分类分布（按 genres 拆分统计）
  const genreCounter = new Map();
  for (const row of db.prepare('SELECT genres FROM zhao_movies').all()) {
    for (const item of String(row.genres || '').split('/')) {
      const name = item.trim();
      if (name) {
        genreCounter.set(name, (genreCounter.get(name) || 0) + 1);
      }
    }
  }
  const movieGenreDist = [...genreCounter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // 近 7 天新增（电影 + 图书，按日期分组）
  const recent = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const pad = (value) => String(value).padStart(2, '0');
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const movieAdded = db.prepare('SELECT COUNT(*) AS c FROM zhao_movies WHERE created_at LIKE ?').get(`${day}%`).c;
    const bookAdded = db.prepare('SELECT COUNT(*) AS c FROM zhao_books WHERE created_at LIKE ?').get(`${day}%`).c;
    recent.push({ date: day.slice(5), movie: movieAdded, book: bookAdded, total: movieAdded + bookAdded });
  }

  // 评分区间分布（电影）
  const ratingBuckets = [
    { name: '9.0 以上', min: 9.0, max: 10 },
    { name: '8.0-8.9', min: 8.0, max: 8.99 },
    { name: '7.0-7.9', min: 7.0, max: 7.99 },
    { name: '7.0 以下', min: 0, max: 6.99 }
  ];
  const movieRatingDist = ratingBuckets.map((bucket) => ({
    name: bucket.name,
    count: db
      .prepare('SELECT COUNT(*) AS c FROM zhao_movies WHERE rating >= ? AND rating <= ?')
      .get(bucket.min, bucket.max).c
  }));

  zhaoSendOk(res, {
    summary: { movieCount, bookCount, userCount, reviewCount, favoriteCount },
    movieGenreDist,
    movieRatingDist,
    recent7: recent
  });
});

/* ---------------- 电影管理 ---------------- */

router.get('/movies', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const keyword = (req.query.kw || '').trim();
  let where = '1 = 1';
  const params = [];
  if (keyword) {
    where += ' AND (title LIKE ? OR director LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_movies WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM zhao_movies WHERE ${where} ORDER BY movie_id DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  zhaoSendOk(res, { total, page, size, list });
});

router.post('/movies', (req, res) => {
  const { title = '', director = '', actors = '', year = null, region = '', genres = '', duration = null, rating = 0, rating_count = 0, summary = '', cover = '' } = req.body || {};
  if (!String(title).trim()) {
    return zhaoSendFail(res, '电影名称不能为空');
  }
  const db = zhaoGetDb();
  const result = db
    .prepare('INSERT INTO zhao_movies (title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(
      String(title).trim(), String(req.body.original_title || '').trim(), String(cover).trim(), String(director).trim(), String(actors).trim(),
      Number(year) || null, String(region).trim(), String(genres).trim(), Number(duration) || null,
      Number(rating) || 0, Number(rating_count) || 0, String(summary).trim(), zhaoNow()
    );
  zhaoSendOk(res, { movie_id: Number(result.lastInsertRowid) }, '新增成功');
});

router.put('/movies/:id', (req, res) => {
  const movieId = Number(req.params.id);
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT movie_id FROM zhao_movies WHERE movie_id = ?').get(movieId);
  if (!exists) {
    return zhaoSendFail(res, '电影不存在');
  }
  const body = req.body || {};
  db.prepare(
    'UPDATE zhao_movies SET title = ?, original_title = ?, cover = ?, director = ?, actors = ?, year = ?, region = ?, genres = ?, duration = ?, rating = ?, rating_count = ?, summary = ? WHERE movie_id = ?'
  ).run(
    String(body.title || '').trim(), String(body.original_title || '').trim(), String(body.cover || '').trim(),
    String(body.director || '').trim(), String(body.actors || '').trim(), Number(body.year) || null,
    String(body.region || '').trim(), String(body.genres || '').trim(), Number(body.duration) || null,
    Number(body.rating) || 0, Number(body.rating_count) || 0, String(body.summary || '').trim(), movieId
  );
  zhaoSendOk(res, null, '修改成功');
});

router.delete('/movies/:id', (req, res) => {
  const movieId = Number(req.params.id);
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT movie_id FROM zhao_movies WHERE movie_id = ?').get(movieId);
  if (!exists) {
    return zhaoSendFail(res, '电影不存在');
  }
  db.prepare('DELETE FROM zhao_movies WHERE movie_id = ?').run(movieId);
  zhaoSendOk(res, null, '删除成功');
});

/* ---------------- 图书管理 ---------------- */

router.get('/books', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const keyword = (req.query.kw || '').trim();
  let where = '1 = 1';
  const params = [];
  if (keyword) {
    where += ' AND (title LIKE ? OR author LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_books WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM zhao_books WHERE ${where} ORDER BY book_id DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  zhaoSendOk(res, { total, page, size, list });
});

router.post('/books', (req, res) => {
  const body = req.body || {};
  if (!String(body.title || '').trim()) {
    return zhaoSendFail(res, '书名不能为空');
  }
  const db = zhaoGetDb();
  const result = db
    .prepare('INSERT INTO zhao_books (title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(
      String(body.title).trim(), String(body.author || '').trim(), String(body.publisher || '').trim(),
      String(body.publish_date || '').trim(), String(body.cover || '').trim(), String(body.isbn || '').trim(),
      Number(body.price) || 0, Number(body.rating) || 0, Number(body.rating_count) || 0,
      String(body.summary || '').trim(), zhaoNow()
    );
  zhaoSendOk(res, { book_id: Number(result.lastInsertRowid) }, '新增成功');
});

router.put('/books/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT book_id FROM zhao_books WHERE book_id = ?').get(bookId);
  if (!exists) {
    return zhaoSendFail(res, '图书不存在');
  }
  const body = req.body || {};
  db.prepare(
    'UPDATE zhao_books SET title = ?, author = ?, publisher = ?, publish_date = ?, cover = ?, isbn = ?, price = ?, rating = ?, rating_count = ?, summary = ? WHERE book_id = ?'
  ).run(
    String(body.title || '').trim(), String(body.author || '').trim(), String(body.publisher || '').trim(),
    String(body.publish_date || '').trim(), String(body.cover || '').trim(), String(body.isbn || '').trim(),
    Number(body.price) || 0, Number(body.rating) || 0, Number(body.rating_count) || 0,
    String(body.summary || '').trim(), bookId
  );
  zhaoSendOk(res, null, '修改成功');
});

router.delete('/books/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT book_id FROM zhao_books WHERE book_id = ?').get(bookId);
  if (!exists) {
    return zhaoSendFail(res, '图书不存在');
  }
  db.prepare('DELETE FROM zhao_books WHERE book_id = ?').run(bookId);
  zhaoSendOk(res, null, '删除成功');
});

/* ---------------- 用户管理 ---------------- */

router.get('/users', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const keyword = (req.query.kw || '').trim();
  let where = '1 = 1';
  const params = [];
  if (keyword) {
    where += ' AND (username LIKE ? OR nickname LIKE ? OR email LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
  }
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_users WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(
      `SELECT user_id, username, nickname, email, phone, avatar, role, status, created_at
       FROM zhao_users WHERE ${where} ORDER BY user_id ASC LIMIT ? OFFSET ?`
    )
    .all(...params, size, offset);
  zhaoSendOk(res, { total, page, size, list });
});

router.post('/users', (req, res) => {
  const { username = '', password = '', nickname = '', email = '', phone = '', role = 'user', status = 1 } = req.body || {};
  if (!String(username).trim() || !String(password).trim()) {
    return zhaoSendFail(res, '用户名与密码不能为空');
  }
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT user_id FROM zhao_users WHERE username = ?').get(String(username).trim());
  if (exists) {
    return zhaoSendFail(res, '该用户名已存在');
  }
  const result = db
    .prepare('INSERT INTO zhao_users (username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(
      String(username).trim(), zhaoHashPassword(password), String(nickname).trim() || String(username).trim(),
      String(email).trim(), String(phone).trim(), 'images/avatar/avatar-default.svg',
      role === 'admin' ? 'admin' : 'user', Number(status) === 1 ? 1 : 0, zhaoNow()
    );
  zhaoSendOk(res, { user_id: Number(result.lastInsertRowid) }, '新增成功');
});

router.put('/users/:id', (req, res) => {
  const userId = Number(req.params.id);
  const db = zhaoGetDb();
  const exists = db.prepare('SELECT user_id, nickname FROM zhao_users WHERE user_id = ?').get(userId);
  if (!exists) {
    return zhaoSendFail(res, '用户不存在');
  }
  const body = req.body || {};
  if (body.password) {
    db.prepare('UPDATE zhao_users SET password = ? WHERE user_id = ?').run(zhaoHashPassword(body.password), userId);
  }
  db.prepare('UPDATE zhao_users SET nickname = ?, email = ?, phone = ?, role = ?, status = ? WHERE user_id = ?').run(
    String(body.nickname || '').trim() || exists.nickname,
    String(body.email || '').trim(),
    String(body.phone || '').trim(),
    body.role === 'admin' ? 'admin' : 'user',
    Number(body.status) === 1 ? 1 : 0,
    userId
  );
  zhaoSendOk(res, null, '修改成功');
});

router.delete('/users/:id', (req, res) => {
  const userId = Number(req.params.id);
  const db = zhaoGetDb();
  if (userId === req.zhaoUser.user_id) {
    return zhaoSendFail(res, '不能删除当前登录的账号');
  }
  const exists = db.prepare('SELECT user_id, username FROM zhao_users WHERE user_id = ?').get(userId);
  if (!exists) {
    return zhaoSendFail(res, '用户不存在');
  }
  if (exists.username === 'admin') {
    return zhaoSendFail(res, '内置管理员账号不可删除');
  }
  db.prepare('DELETE FROM zhao_users WHERE user_id = ?').run(userId);
  zhaoSendOk(res, null, '删除成功');
});

module.exports = router;
