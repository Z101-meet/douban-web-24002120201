/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/review-routes.js
 * 创建时间：2026-12-14
 * 说明：短评接口 —— 某条目评论分页列表、发表评论（需登录）、删除本人评论。
 *       路径：/api/review/list、/api/review/add、/api/review/delete
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');
const { zhaoRequireAuth } = require('../middleware/auth');

const router = express.Router();

/** 评论列表：type=movie|book + id，联表取用户昵称与头像 */
router.get('/list', (req, res) => {
  const itemId = Number(req.query.id);
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const isBook = req.query.type === 'book';
  const column = isBook ? 'r.book_id' : 'r.movie_id';

  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_reviews r WHERE ${column} = ?`).get(itemId).c;
  const list = db
    .prepare(
      `SELECT r.review_id, r.score, r.content, r.created_at, u.user_id, u.username, u.nickname, u.avatar
       FROM zhao_reviews r JOIN zhao_users u ON u.user_id = r.user_id
       WHERE ${column} = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?`
    )
    .all(itemId, size, offset);

  const avg = db.prepare(`SELECT AVG(score) AS a FROM zhao_reviews r WHERE ${column} = ?`).get(itemId).a;
  zhaoSendOk(res, { total, page, size, avg_score: avg ? Number(avg.toFixed(1)) : 0, list });
});

/** 我的短评：联表取电影 / 图书标题与封面（个人中心使用） */
router.get('/my', zhaoRequireAuth, (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const userId = req.zhaoUser.user_id;
  const total = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE user_id = ?').get(userId).c;
  const list = db
    .prepare(
      `SELECT r.review_id, r.score, r.content, r.created_at,
              CASE WHEN r.movie_id IS NOT NULL THEN 'movie' ELSE 'book' END AS type,
              COALESCE(r.movie_id, r.book_id) AS item_id,
              COALESCE(m.title, b.title) AS title,
              COALESCE(m.cover, b.cover) AS cover
       FROM zhao_reviews r
       LEFT JOIN zhao_movies m ON m.movie_id = r.movie_id
       LEFT JOIN zhao_books b ON b.book_id = r.book_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC LIMIT ? OFFSET ?`
    )
    .all(userId, size, offset);
  zhaoSendOk(res, { total, page, size, list });
});

/** 发表评论 */
router.post('/add', zhaoRequireAuth, (req, res) => {
  const { id, type = 'movie', score = 5, content = '' } = req.body || {};
  const itemId = Number(id);
  const scoreValue = Math.min(5, Math.max(1, Number(score) || 5));
  const text = String(content).trim();

  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  if (text.length < 5) {
    return zhaoSendFail(res, '评论内容至少 5 个字');
  }

  const db = zhaoGetDb();
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const isBook = type === 'book';

  const result = db
    .prepare('INSERT INTO zhao_reviews (user_id, movie_id, book_id, score, content, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.zhaoUser.user_id, isBook ? null : itemId, isBook ? itemId : null, scoreValue, text, createdAt);

  return zhaoSendOk(res, { review_id: Number(result.lastInsertRowid) }, '评论发表成功');
});

/** 删除评论：只能删除自己发表的评论 */
router.delete('/delete', zhaoRequireAuth, (req, res) => {
  const reviewId = Number(req.query.id);
  if (!reviewId) {
    return zhaoSendFail(res, '缺少有效的评论 id');
  }
  const db = zhaoGetDb();
  const row = db.prepare('SELECT user_id FROM zhao_reviews WHERE review_id = ?').get(reviewId);
  if (!row) {
    return zhaoSendFail(res, '评论不存在');
  }
  if (row.user_id !== req.zhaoUser.user_id && req.zhaoUser.role !== 'admin') {
    return zhaoSendFail(res, '只能删除自己发表的评论');
  }
  db.prepare('DELETE FROM zhao_reviews WHERE review_id = ?').run(reviewId);
  return zhaoSendOk(res, null, '评论已删除');
});

module.exports = router;
