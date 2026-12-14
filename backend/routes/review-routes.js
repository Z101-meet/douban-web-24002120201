/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/review-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：短评接口 —— 某条目评论分页列表、评分分布统计、标记「有用」、发表评论（需登录）、删除本人评论。
 *       路径：/api/review/list、/api/review/stats、/api/review/useful、/api/review/add、/api/review/delete
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');
const { zhaoRequireAuth, zhaoOptionalAuth } = require('../middleware/auth');

const router = express.Router();

/** 评论列表：type=movie|book + id，联表取用户昵称与头像，登录时附带「我是否点过有用」 */
router.get('/list', zhaoOptionalAuth, (req, res) => {
  const itemId = Number(req.query.id);
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const isBook = req.query.type === 'book';
  const column = isBook ? 'r.book_id' : 'r.movie_id';
  const userId = req.zhaoUser ? req.zhaoUser.user_id : 0;

  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_reviews r WHERE ${column} = ?`).get(itemId).c;
  const list = db
    .prepare(
      `SELECT r.review_id, r.score, r.content, r.useful_count, r.created_at, u.user_id, u.username, u.nickname, u.avatar,
              CASE WHEN EXISTS (
                SELECT 1 FROM zhao_review_useful ru WHERE ru.review_id = r.review_id AND ru.user_id = ?
              ) THEN 1 ELSE 0 END AS useful_by_me
       FROM zhao_reviews r JOIN zhao_users u ON u.user_id = r.user_id
       WHERE ${column} = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?`
    )
    .all(userId, itemId, size, offset)
    .map((row) => ({ ...row, useful_by_me: Boolean(row.useful_by_me) }));

  const avg = db.prepare(`SELECT AVG(score) AS a FROM zhao_reviews r WHERE ${column} = ?`).get(itemId).a;
  zhaoSendOk(res, { total, page, size, avg_score: avg ? Number(avg.toFixed(1)) : 0, list });
});

/** 评分分布：返回 5→1 星各自人数与占比（详情页评分分布直方图） */
router.get('/stats', (req, res) => {
  const itemId = Number(req.query.id);
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  const db = zhaoGetDb();
  const column = req.query.type === 'book' ? 'book_id' : 'movie_id';
  const rows = db
    .prepare(`SELECT score, COUNT(*) AS c FROM zhao_reviews WHERE ${column} = ? GROUP BY score`)
    .all(itemId);
  const counter = new Map(rows.map((row) => [Number(row.score), Number(row.c)]));
  const total = rows.reduce((sum, row) => sum + Number(row.c), 0);
  const sum = rows.reduce((sum, row) => sum + Number(row.c) * Number(row.score), 0);
  const dist = [5, 4, 3, 2, 1].map((score) => {
    const count = counter.get(score) || 0;
    return { score, count, percent: total ? Number(((count * 100) / total).toFixed(1)) : 0 };
  });
  zhaoSendOk(res, { total, avg_score: total ? Number((sum / total).toFixed(1)) : 0, dist });
});

/** 标记「有用」：同一用户对同一条短评只计一次 */
router.post('/useful', zhaoRequireAuth, (req, res) => {
  const reviewId = Number((req.body || {}).id);
  if (!reviewId) {
    return zhaoSendFail(res, '缺少有效的短评 id');
  }
  const db = zhaoGetDb();
  const review = db.prepare('SELECT review_id, useful_count FROM zhao_reviews WHERE review_id = ?').get(reviewId);
  if (!review) {
    return zhaoSendFail(res, '短评不存在');
  }
  const exists = db
    .prepare('SELECT useful_id FROM zhao_review_useful WHERE review_id = ? AND user_id = ?')
    .get(reviewId, req.zhaoUser.user_id);
  if (exists) {
    return zhaoSendOk(res, { useful: true, useful_count: review.useful_count }, '你已经标记过这条短评');
  }
  const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
  db.prepare('INSERT INTO zhao_review_useful (review_id, user_id, created_at) VALUES (?, ?, ?)').run(
    reviewId,
    req.zhaoUser.user_id,
    createdAt
  );
  db.prepare('UPDATE zhao_reviews SET useful_count = useful_count + 1 WHERE review_id = ?').run(reviewId);
  return zhaoSendOk(res, { useful: true, useful_count: review.useful_count + 1 }, '已标记有用');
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
