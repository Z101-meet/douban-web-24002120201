/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/feed-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：友邻广播接口 —— 把「短评」「观看标记」「收藏」三种行为合并成一条时间流，
 *       首页友邻广播区按时间倒序分页展示。路径：/api/feed/list
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoParsePage } = require('../utils/response');

const router = express.Router();

/** 三种行为 UNION ALL 成统一活动流，联表补上条目标题与封面 */
const ZHAO_FEED_SQL = `
  SELECT * FROM (
    SELECT 'review' AS kind,
           r.review_id AS id,
           r.created_at AS created_at,
           r.score AS score,
           r.content AS content,
           '' AS status,
           u.user_id AS user_id,
           u.nickname AS nickname,
           u.avatar AS avatar,
           CASE WHEN r.movie_id IS NOT NULL THEN 'movie' ELSE 'book' END AS item_type,
           COALESCE(r.movie_id, r.book_id) AS item_id,
           COALESCE(m.title, b.title) AS title,
           COALESCE(m.cover, b.cover) AS cover
    FROM zhao_reviews r
    JOIN zhao_users u ON u.user_id = r.user_id
    LEFT JOIN zhao_movies m ON m.movie_id = r.movie_id
    LEFT JOIN zhao_books b ON b.book_id = r.book_id

    UNION ALL

    SELECT 'mark',
           k.mark_id,
           k.updated_at,
           NULL,
           '',
           k.status,
           u.user_id,
           u.nickname,
           u.avatar,
           k.item_type,
           k.item_id,
           COALESCE(m.title, b.title),
           COALESCE(m.cover, b.cover)
    FROM zhao_marks k
    JOIN zhao_users u ON u.user_id = k.user_id
    LEFT JOIN zhao_movies m ON m.movie_id = k.item_id AND k.item_type = 'movie'
    LEFT JOIN zhao_books b ON b.book_id = k.item_id AND k.item_type = 'book'

    UNION ALL

    SELECT 'favorite',
           f.fav_id,
           f.created_at,
           NULL,
           '',
           '',
           u.user_id,
           u.nickname,
           u.avatar,
           CASE WHEN f.movie_id IS NOT NULL THEN 'movie' ELSE 'book' END,
           COALESCE(f.movie_id, f.book_id),
           COALESCE(m.title, b.title),
           COALESCE(m.cover, b.cover)
    FROM zhao_favorites f
    JOIN zhao_users u ON u.user_id = f.user_id
    LEFT JOIN zhao_movies m ON m.movie_id = f.movie_id
    LEFT JOIN zhao_books b ON b.book_id = f.book_id
  )
  ORDER BY created_at DESC
  LIMIT ? OFFSET ?
`;

/** 友邻广播列表：分页 + 时间倒序 */
router.get('/list', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const total =
    db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews').get().c +
    db.prepare('SELECT COUNT(*) AS c FROM zhao_marks').get().c +
    db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites').get().c;

  const list = db
    .prepare(ZHAO_FEED_SQL)
    .all(size, offset)
    .map((row) => ({
      ...row,
      id: Number(row.id),
      item_id: Number(row.item_id),
      user_id: Number(row.user_id),
      score: row.score === null ? null : Number(row.score)
    }));

  zhaoSendOk(res, { total, page, size, list });
});

module.exports = router;
