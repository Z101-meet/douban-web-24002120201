/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/init-db.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库初始化脚本。执行 node db/init-db.js 将重建全部表并写入测试数据。
 *       建表语句来自 db/schema.js，测试数据来自 db/seed-data.js。
 */
const { zhaoGetDb, ZHAO_DB_FILE } = require('./database');
const { ZHAO_SCHEMA_SQL } = require('./schema');
const { zhaoSeedPresetKb } = require('./kb-store');
const { zhaoHashPassword } = require('../utils/password');
const { ZHAO_MOVIES, ZHAO_BOOKS, ZHAO_USERS, ZHAO_REVIEWS, ZHAO_MARKS, ZHAO_FAVORITES } = require('./seed-data');

const ZHAO_DROP_SQL = `
DROP TABLE IF EXISTS zhao_kb_chunks;
DROP TABLE IF EXISTS zhao_kb_files;
DROP TABLE IF EXISTS zhao_favorites;
DROP TABLE IF EXISTS zhao_marks;
DROP TABLE IF EXISTS zhao_review_useful;
DROP TABLE IF EXISTS zhao_reviews;
DROP TABLE IF EXISTS zhao_books;
DROP TABLE IF EXISTS zhao_movies;
DROP TABLE IF EXISTS zhao_users;
`;

function zhaoInitDatabase() {
  const db = zhaoGetDb();
  db.exec(ZHAO_DROP_SQL);
  db.exec(ZHAO_SCHEMA_SQL);

  // 用户
  const insertUser = db.prepare(
    'INSERT INTO zhao_users (username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const userMap = new Map();
  for (const user of ZHAO_USERS) {
    const result = insertUser.run(
      user.username,
      zhaoHashPassword(user.password),
      user.nickname,
      user.email,
      user.phone,
      user.avatar,
      user.role,
      1,
      user.created_at
    );
    userMap.set(user.username, Number(result.lastInsertRowid));
  }

  // 电影
  const insertMovie = db.prepare(
    'INSERT INTO zhao_movies (title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const movieIds = [];
  for (const movie of ZHAO_MOVIES) {
    const result = insertMovie.run(
      movie.title, movie.original_title, movie.cover, movie.director, movie.actors,
      movie.year, movie.region, movie.genres, movie.duration, movie.rating,
      movie.rating_count, movie.summary, movie.created_at
    );
    movieIds.push(Number(result.lastInsertRowid));
  }

  // 图书
  const insertBook = db.prepare(
    'INSERT INTO zhao_books (title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const bookIds = [];
  for (const book of ZHAO_BOOKS) {
    const result = insertBook.run(
      book.title, book.author, book.publisher, book.publish_date, book.cover,
      book.isbn, book.price, book.rating, book.rating_count, book.summary, book.created_at
    );
    bookIds.push(Number(result.lastInsertRowid));
  }

  // 评论（含「有用」累计数）
  const insertReview = db.prepare(
    'INSERT INTO zhao_reviews (user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (const review of ZHAO_REVIEWS) {
    const userId = userMap.get(review.user);
    const movieId = review.type === 'movie' ? movieIds[review.index - 1] : null;
    const bookId = review.type === 'book' ? bookIds[review.index - 1] : null;
    insertReview.run(userId, movieId, bookId, review.score, review.content, review.useful_count || 0, review.created_at);
  }

  // 观看标记（想看 / 在看 / 看过）
  const insertMark = db.prepare(
    'INSERT INTO zhao_marks (user_id, item_type, item_id, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const mark of ZHAO_MARKS) {
    insertMark.run(
      userMap.get(mark.user),
      mark.type,
      mark.type === 'book' ? bookIds[mark.index - 1] : movieIds[mark.index - 1],
      mark.status,
      mark.created_at,
      mark.updated_at
    );
  }

  // 收藏
  const insertFavorite = db.prepare(
    'INSERT INTO zhao_favorites (user_id, movie_id, book_id, created_at) VALUES (?, ?, ?, ?)'
  );
  for (const favorite of ZHAO_FAVORITES) {
    const userId = userMap.get(favorite.user);
    const movieId = favorite.type === 'movie' ? movieIds[favorite.index - 1] : null;
    const bookId = favorite.type === 'book' ? bookIds[favorite.index - 1] : null;
    insertFavorite.run(userId, movieId, bookId, favorite.created_at);
  }

  // AI 知识库：写入预置知识库文件（解析 + 切块入库）
  const kbFiles = zhaoSeedPresetKb();

  // 短评「有用」记录：按 reviews.useful_count 生成并回写计数，保证两表一致
  const { zhaoSeedReviewUseful } = require('./seed-useful');
  zhaoSeedReviewUseful();

  const counts = {
    users: db.prepare('SELECT COUNT(*) AS c FROM zhao_users').get().c,
    movies: db.prepare('SELECT COUNT(*) AS c FROM zhao_movies').get().c,
    books: db.prepare('SELECT COUNT(*) AS c FROM zhao_books').get().c,
    reviews: db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews').get().c,
    useful: db.prepare('SELECT COUNT(*) AS c FROM zhao_review_useful').get().c,
    marks: db.prepare('SELECT COUNT(*) AS c FROM zhao_marks').get().c,
    favorites: db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites').get().c,
    kbFiles: kbFiles.length,
    kbChunks: db.prepare('SELECT COUNT(*) AS c FROM zhao_kb_chunks').get().c
  };
  return counts;
}

if (require.main === module) {
  const counts = zhaoInitDatabase();
  console.log('数据库初始化完成：', ZHAO_DB_FILE);
  console.log(`用户 ${counts.users} 条 / 电影 ${counts.movies} 条 / 图书 ${counts.books} 条 / 短评 ${counts.reviews} 条 / 有用 ${counts.useful} 条 / 标记 ${counts.marks} 条 / 收藏 ${counts.favorites} 条`);
  console.log(`知识库 ${counts.kbFiles} 个文件 / ${counts.kbChunks} 个片段`);
}

module.exports = { zhaoInitDatabase };
