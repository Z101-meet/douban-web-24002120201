/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/book-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：图书前台接口 —— 列表、详情、搜索、推荐。
 *       路径：/api/books/list、/api/books/detail、/api/books/search、/api/books/hot
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');

const router = express.Router();

/** 列表：支持 page/size/sort */
router.get('/list', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const sortMap = {
    latest: 'created_at DESC',
    rating: 'rating DESC',
    hot: 'rating_count DESC'
  };
  const orderBy = sortMap[req.query.sort] || sortMap.latest;

  const total = db.prepare('SELECT COUNT(*) AS c FROM zhao_books').get().c;
  const list = db
    .prepare(`SELECT * FROM zhao_books ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(size, offset);

  zhaoSendOk(res, { total, page, size, list });
});

/** 详情：按 id 返回完整信息 */
router.get('/detail', (req, res) => {
  const bookId = Number(req.query.id);
  if (!bookId) {
    return zhaoSendFail(res, '缺少有效的图书 id');
  }
  const db = zhaoGetDb();
  const book = db.prepare('SELECT * FROM zhao_books WHERE book_id = ?').get(bookId);
  if (!book) {
    return zhaoSendFail(res, '图书不存在');
  }
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE book_id = ?').get(bookId).c;
  const favoriteCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites WHERE book_id = ?').get(bookId).c;
  let related = db
    .prepare('SELECT book_id, title, cover, rating, author FROM zhao_books WHERE book_id != ? AND (author = ? OR publisher = ?) ORDER BY rating DESC LIMIT 6')
    .all(bookId, book.author, book.publisher);
  if (related.length < 6) {
    const exclude = [bookId, ...related.map((row) => row.book_id)];
    const placeholders = exclude.map(() => '?').join(',');
    const fill = db
      .prepare(`SELECT book_id, title, cover, rating, author FROM zhao_books WHERE book_id NOT IN (${placeholders}) ORDER BY rating DESC LIMIT ?`)
      .all(...exclude, 6 - related.length);
    related = related.concat(fill);
  }
  return zhaoSendOk(res, { ...book, review_count: reviewCount, favorite_count: favoriteCount, related });
});

/** 搜索：按书名 / 作者 / 出版社模糊匹配 */
router.get('/search', (req, res) => {
  const keyword = (req.query.kw || '').trim();
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  if (!keyword) {
    return zhaoSendOk(res, { total: 0, page, size, keyword, list: [] });
  }
  const like = `%${keyword}%`;
  const where = 'title LIKE ? OR author LIKE ? OR publisher LIKE ?';
  const params = [like, like, like];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_books WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM zhao_books WHERE ${where} ORDER BY rating DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  return zhaoSendOk(res, { total, page, size, keyword, list });
});

/** 推荐位 */
router.get('/hot', (req, res) => {
  const db = zhaoGetDb();
  const limit = Math.min(20, Number(req.query.limit) || 6);
  const list = db
    .prepare('SELECT book_id, title, author, cover, rating, summary FROM zhao_books ORDER BY rating DESC LIMIT ?')
    .all(limit);
  zhaoSendOk(res, { list });
});

module.exports = router;
