/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/schema.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：建表 SQL 定义（按执行顺序）。init-db.js 建库与 export-sql.js 导出 SQL 共用本文件，
 *       保证数据库可按文档重建。共计 9 个实体：电影、图书、用户、评论、评论有用、观看标记、收藏，
 *       以及 AI 知识库的文件表与片段表（RAG）。
 */

const ZHAO_CORE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS zhao_users (
  user_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,
  nickname   TEXT    NOT NULL,
  email      TEXT,
  phone      TEXT,
  avatar     TEXT,
  role       TEXT    NOT NULL DEFAULT 'user',
  status     INTEGER NOT NULL DEFAULT 1,
  created_at TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS zhao_movies (
  movie_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT    NOT NULL,
  original_title TEXT,
  cover          TEXT,
  director       TEXT,
  actors         TEXT,
  year           INTEGER,
  region         TEXT,
  genres         TEXT,
  duration       INTEGER,
  rating         REAL,
  rating_count   INTEGER,
  summary        TEXT,
  created_at     TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS zhao_books (
  book_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT    NOT NULL,
  author       TEXT,
  publisher    TEXT,
  publish_date TEXT,
  cover        TEXT,
  isbn         TEXT,
  price        REAL,
  rating       REAL,
  rating_count INTEGER,
  summary      TEXT,
  created_at   TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS zhao_reviews (
  review_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL,
  movie_id     INTEGER,
  book_id      INTEGER,
  score        INTEGER NOT NULL,
  content      TEXT    NOT NULL,
  useful_count INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES zhao_movies (movie_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES zhao_books (book_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS zhao_review_useful (
  useful_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  review_id  INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,
  created_at TEXT    NOT NULL,
  FOREIGN KEY (review_id) REFERENCES zhao_reviews (review_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS zhao_marks (
  mark_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  item_type  TEXT    NOT NULL,
  item_id    INTEGER NOT NULL,
  status     TEXT    NOT NULL,
  created_at TEXT    NOT NULL,
  updated_at TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS zhao_favorites (
  fav_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  movie_id   INTEGER,
  book_id    INTEGER,
  created_at TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES zhao_movies (movie_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES zhao_books (book_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_movies_title   ON zhao_movies (title);
CREATE INDEX IF NOT EXISTS idx_movies_genres  ON zhao_movies (genres);
CREATE INDEX IF NOT EXISTS idx_books_title    ON zhao_books (title);
CREATE INDEX IF NOT EXISTS idx_reviews_movie  ON zhao_reviews (movie_id);
CREATE INDEX IF NOT EXISTS idx_reviews_book   ON zhao_reviews (book_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_useful_review_user ON zhao_review_useful (review_id, user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_mark_user_item ON zhao_marks (user_id, item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_mark_item ON zhao_marks (item_type, item_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_user_movie ON zhao_favorites (user_id, movie_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_user_book  ON zhao_favorites (user_id, book_id);
`;

/** AI 知识库（RAG）相关表：文件表 + 片段表，单独抽出来便于旧库平滑升级 */
const ZHAO_KB_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS zhao_kb_files (
  file_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name   TEXT    NOT NULL,
  file_type   TEXT    NOT NULL,
  file_size   INTEGER NOT NULL DEFAULT 0,
  chunk_count INTEGER NOT NULL DEFAULT 0,
  char_count  INTEGER NOT NULL DEFAULT 0,
  source      TEXT    NOT NULL DEFAULT 'upload',
  created_at  TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS zhao_kb_chunks (
  chunk_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id     INTEGER NOT NULL,
  chunk_index INTEGER NOT NULL,
  content     TEXT    NOT NULL,
  char_count  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL,
  FOREIGN KEY (file_id) REFERENCES zhao_kb_files (file_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_kb_chunks_file ON zhao_kb_chunks (file_id);
`;

/** 全量建表语句 = 业务表 + 知识库表 */
const ZHAO_SCHEMA_SQL = `${ZHAO_CORE_SCHEMA_SQL}${ZHAO_KB_SCHEMA_SQL}`;

/** 建表语句列表（供导出 SQL 与初始化复用，顺序即执行顺序） */
const ZHAO_TABLE_NAMES = [
  'zhao_users',
  'zhao_movies',
  'zhao_books',
  'zhao_reviews',
  'zhao_review_useful',
  'zhao_marks',
  'zhao_favorites',
  'zhao_kb_files',
  'zhao_kb_chunks'
];

module.exports = { ZHAO_SCHEMA_SQL, ZHAO_CORE_SCHEMA_SQL, ZHAO_KB_SCHEMA_SQL, ZHAO_TABLE_NAMES };
