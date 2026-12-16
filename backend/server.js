/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：server.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 服务入口。职责：
 *       1. 首次启动时若数据库不存在则自动建库并写入测试数据
 *       2. 静态托管前端页面（项目根目录），实现前后端同源访问
 *       3. 为全部接口开放跨域访问（手写 CORS 响应头，便于跨端调试）
 *       4. 挂载全部接口路由，统一 404 与异常处理
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const zhaoConfig = require('./config');
const { ZHAO_DB_FILE } = require('./db/database');

// 首次启动自动初始化数据库
if (!fs.existsSync(ZHAO_DB_FILE)) {
  const { zhaoInitDatabase } = require('./db/init-db');
  const counts = zhaoInitDatabase();
  console.log(`[init] 已自动创建数据库并写入测试数据：电影 ${counts.movies} 条 / 图书 ${counts.books} 条 / 用户 ${counts.users} 条`);
}

// AI 知识库：老库平滑升级（建表）并补齐缺失的预置文件（用户上传的文件不受影响）
{
  const { zhaoEnsureKb } = require('./db/kb-store');
  const created = zhaoEnsureKb();
  if (created.length) {
    console.log(`[init] 已写入预置知识库文件 ${created.length} 个：${created.map((item) => `${item.file_name}（${item.chunk_count} 段）`).join('、')}`);
  }
}

// 短评「有用」测试数据：空表时按 reviews.useful_count 生成记录并回写计数
{
  const { zhaoEnsureUseful } = require('./db/seed-useful');
  const added = zhaoEnsureUseful();
  if (added > 0) {
    console.log(`[init] 已生成短评「有用」记录 ${added} 条（zhao_review_useful）`);
  }
}

const zhaoApp = express();
// 知识库上传走 Base64 JSON，单文件 5MB 对应约 6.7MB，这里放宽到 12MB
zhaoApp.use(express.json({ limit: '12mb' }));
zhaoApp.use(express.urlencoded({ extended: false }));

// 跨域支持：允许任意来源访问接口（手写响应头，不引入第三方依赖）
zhaoApp.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

// 接口访问日志与限流（只作用于 /api）
const { zhaoAccessLog } = require('./middleware/access-log');
const { zhaoRateLimit } = require('./middleware/rate-limit');
zhaoApp.use(zhaoAccessLog);
zhaoApp.use(zhaoRateLimit);

// 接口路由
zhaoApp.use('/api/movies', require('./routes/movie-routes'));
zhaoApp.use('/api/books', require('./routes/book-routes'));
zhaoApp.use('/api/user', require('./routes/user-routes'));
zhaoApp.use('/api/favorite', require('./routes/favorite-routes'));
zhaoApp.use('/api/review', require('./routes/review-routes'));
zhaoApp.use('/api/mark', require('./routes/mark-routes'));
zhaoApp.use('/api/feed', require('./routes/feed-routes'));
zhaoApp.use('/api/admin', require('./routes/admin-routes'));
zhaoApp.use('/api/chat', require('./routes/chat-routes'));
zhaoApp.use('/api/kb', require('./routes/kb-routes'));

// 前端静态资源（项目根目录）
const ZHAO_WEB_ROOT = path.join(__dirname, '..');
zhaoApp.use(express.static(ZHAO_WEB_ROOT, { extensions: ['html'] }));

// 接口 404
zhaoApp.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
});

// 页面 404：非接口路径统一返回站内 404 页面
zhaoApp.use((req, res) => {
  res.status(404).sendFile(path.join(ZHAO_WEB_ROOT, '404.html'));
});

// 统一异常处理
zhaoApp.use((error, req, res, next) => {
  console.error('[error]', error);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

zhaoApp.listen(zhaoConfig.port, () => {
  console.log(`服务已启动：http://localhost:${zhaoConfig.port}`);
  console.log(`后台入口：http://localhost:${zhaoConfig.port}/admin/dashboard.html`);
});
