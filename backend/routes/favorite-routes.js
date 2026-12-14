/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/favorite-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：收藏接口（需登录）—— 我的收藏列表、收藏/取消收藏切换、收藏状态查询。
 *       路径：/api/favorite/list、/api/favorite/toggle、/api/favorite/check
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');
const { zhaoRequireAuth, zhaoOptionalAuth } = require('../middleware/auth');

const router = express.Router();

/** 我的收藏列表：type=movie|book，带条目标题与封面 */
router.get('/list', zhaoRequireAuth, (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const type = req.query.type === 'book' ? 'book' : 'movie';

  const where = type === 'book' ? 'f.user_id = ? AND f.book_id IS NOT NULL' : 'f.user_id = ? AND f.movie_id IS NOT NULL';
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_favorites f WHERE ${where}`).get(req.zhaoUser.user_id).c;

  const sql = type === 'book'
    ? `SELECT f.fav_id, f.created_at AS fav_time, b.book_id AS item_id, b.title, b.cover, b.rating, b.author AS extra
       FROM zhao_favorites f JOIN zhao_books b ON b.book_id = f.book_id
       WHERE ${where} ORDER BY f.created_at DESC LIMIT ? OFFSET ?`
    : `SELECT f.fav_id, f.created_at AS fav_time, m.movie_id AS item_id, m.title, m.cover, m.rating, m.genres AS extra
       FROM zhao_favorites f JOIN zhao_movies m ON m.movie_id = f.movie_id
       WHERE ${where} ORDER BY f.created_at DESC LIMIT ? OFFSET ?`;

  const list = db.prepare(sql).all(req.zhaoUser.user_id, size, offset);
  zhaoSendOk(res, { total, page, size, type, list });
});

/** 收藏状态：详情页判断按钮文案 */
router.get('/check', zhaoOptionalAuth, (req, res) => {
  if (!req.zhaoUser) {
    return zhaoSendOk(res, { favorited: false, login: false });
  }
  const db = zhaoGetDb();
  const movieId = Number(req.query.id) || null;
  const bookId = req.query.type === 'book' ? movieId : null;
  const row = bookId
    ? db.prepare('SELECT fav_id FROM zhao_favorites WHERE user_id = ? AND book_id = ?').get(req.zhaoUser.user_id, bookId)
    : db.prepare('SELECT fav_id FROM zhao_favorites WHERE user_id = ? AND movie_id = ?').get(req.zhaoUser.user_id, movieId);
  return zhaoSendOk(res, { favorited: Boolean(row), login: true });
});

/** 收藏 / 取消收藏 */
router.post('/toggle', zhaoRequireAuth, (req, res) => {
  const { id, type = 'movie' } = req.body || {};
  const itemId = Number(id);
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  const db = zhaoGetDb();
  const isBook = type === 'book';
  const column = isBook ? 'book_id' : 'movie_id';

  const exists = db
    .prepare(`SELECT fav_id FROM zhao_favorites WHERE user_id = ? AND ${column} = ?`)
    .get(req.zhaoUser.user_id, itemId);

  if (exists) {
    db.prepare('DELETE FROM zhao_favorites WHERE fav_id = ?').run(exists.fav_id);
    return zhaoSendOk(res, { favorited: false }, '已取消收藏');
  }

  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  db.prepare('INSERT INTO zhao_favorites (user_id, movie_id, book_id, created_at) VALUES (?, ?, ?, ?)').run(
    req.zhaoUser.user_id,
    isBook ? null : itemId,
    isBook ? itemId : null,
    createdAt
  );
  return zhaoSendOk(res, { favorited: true }, '收藏成功');
});

module.exports = router;
