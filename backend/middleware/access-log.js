/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：middleware/access-log.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：接口访问日志中间件。只记录 /api 前缀的请求，输出「方法 路径 状态码 耗时 IP」，
 *       方便在控制台对照前端提问与后端处理结果；静态资源不打印，避免刷屏。
 */

/** 访问日志 */
function zhaoAccessLog(req, res, next) {
  if (!req.path.startsWith('/api')) {
    return next();
  }
  const startedAt = Date.now();
  res.on('finish', () => {
    const ip = String(req.ip || '').replace('::ffff:', '');
    console.log(`[api] ${req.method} ${req.originalUrl} → ${res.statusCode} ${Date.now() - startedAt}ms ${ip}`);
  });
  return next();
}

module.exports = { zhaoAccessLog };
