/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/movie-routes.js
 * 创建时间：2026-12-14  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：电影前台接口 —— 列表（分页 + 分类筛选 + 排序）、详情（按 id）、搜索（关键词）。
 *       路径：/api/movies/list、/api/movies/detail、/api/movies/search
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail, zhaoParsePage } = require('../utils/response');

const router = express.Router();

/** 列表：支持 page/size/genre/sort（latest 最新、rating 评分、hot 热度） */
router.get('/list', (req, res) => {
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  const genre = (req.query.genre || '').trim();
  const region = (req.query.region || '').trim();
  const sortMap = {
    latest: 'created_at DESC',
    rating: 'rating DESC',
    hot: 'rating_count DESC',
    cold: 'rating_count ASC, rating DESC'
  };
  const orderBy = sortMap[req.query.sort] || sortMap.latest;

  let where = '1 = 1';
  const params = [];
  if (genre) {
    where += ' AND genres LIKE ?';
    params.push(`%${genre}%`);
  }
  if (region) {
    const regionMap = {
      华语: ['中国', '香港', '台湾'],
      欧美: ['美国', '英国', '法国', '德国', '意大利'],
      韩国: ['韩国'],
      日本: ['日本']
    };
    const regions = regionMap[region] || [region];
    where += ` AND (${regions.map(() => 'region LIKE ?').join(' OR ')})`;
    regions.forEach((name) => params.push(`%${name}%`));
  }

  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_movies WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM zhao_movies WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`)
    .all(...params, size, offset);

  zhaoSendOk(res, { total, page, size, list });
});

/** 详情：按 id 返回完整信息，附带评论数与收藏数 */
router.get('/detail', (req, res) => {
  const movieId = Number(req.query.id);
  if (!movieId) {
    return zhaoSendFail(res, '缺少有效的电影 id');
  }
  const db = zhaoGetDb();
  const movie = db.prepare('SELECT * FROM zhao_movies WHERE movie_id = ?').get(movieId);
  if (!movie) {
    return zhaoSendFail(res, '电影不存在');
  }
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE movie_id = ?').get(movieId).c;
  const favoriteCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites WHERE movie_id = ?').get(movieId).c;
  const primaryGenre = String(movie.genres || '').split('/')[0].trim();
  let related = db
    .prepare('SELECT movie_id, title, cover, rating, year FROM zhao_movies WHERE movie_id != ? AND genres LIKE ? ORDER BY rating DESC LIMIT 6')
    .all(movieId, `%${primaryGenre}%`);
  if (related.length < 6) {
    const exclude = [movieId, ...related.map((row) => row.movie_id)];
    const placeholders = exclude.map(() => '?').join(',');
    const fill = db
      .prepare(`SELECT movie_id, title, cover, rating, year FROM zhao_movies WHERE movie_id NOT IN (${placeholders}) ORDER BY rating DESC LIMIT ?`)
      .all(...exclude, 6 - related.length);
    related = related.concat(fill);
  }
  return zhaoSendOk(res, { ...movie, review_count: reviewCount, favorite_count: favoriteCount, related });
});

/** 搜索：按标题 / 导演 / 演员模糊匹配 */
router.get('/search', (req, res) => {
  const keyword = (req.query.kw || '').trim();
  const db = zhaoGetDb();
  const { page, size, offset } = zhaoParsePage(req.query);
  if (!keyword) {
    return zhaoSendOk(res, { total: 0, page, size, keyword, list: [] });
  }
  const like = `%${keyword}%`;
  const where = 'title LIKE ? OR director LIKE ? OR actors LIKE ? OR genres LIKE ?';
  const params = [like, like, like, like];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM zhao_movies WHERE ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM zhao_movies WHERE ${where} ORDER BY rating DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  return zhaoSendOk(res, { total, page, size, keyword, list });
});

/** 热门推荐：首页轮播与推荐位使用 */
router.get('/hot', (req, res) => {
  const db = zhaoGetDb();
  const limit = Math.min(20, Number(req.query.limit) || 8);
  const list = db
    .prepare('SELECT movie_id, title, original_title, cover, rating, rating_count, year, region, genres, duration, summary FROM zhao_movies ORDER BY rating DESC LIMIT ?')
    .all(limit);
  zhaoSendOk(res, { list });
});

/** 分类列表：返回全部分类及数量（供列表页筛选栏使用） */
router.get('/genres', (req, res) => {
  const db = zhaoGetDb();
  const rows = db.prepare('SELECT genres FROM zhao_movies').all();
  const counter = new Map();
  for (const row of rows) {
    for (const item of String(row.genres || '').split('/')) {
      const name = item.trim();
      if (!name) {
        continue;
      }
      counter.set(name, (counter.get(name) || 0) + 1);
    }
  }
  const list = [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  zhaoSendOk(res, { list });
});

module.exports = router;
