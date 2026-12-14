/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：middleware/rate-limit.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：简易内存限流中间件（零第三方依赖），按「规则名 + 客户端 IP」在时间窗口内计数：
 *       1. 登录 / 注册：10 次 / 分钟，防暴力尝试；
 *       2. 知识库上传：10 次 / 分钟，防连续大文件占满内存；
 *       3. AI 对话与知识库问答：20 次 / 分钟，避免免费模型被刷到限流；
 *       4. 其他写操作：60 次 / 分钟，兜底保护。
 *       超限返回 429 与统一 JSON 结构，并带 Retry-After 头。
 */
const ZHAO_RULES = [
  {
    name: 'auth',
    windowMs: 60 * 1000,
    max: 10,
    message: '登录 / 注册请求过于频繁，请 1 分钟后再试',
    match: (req) => req.method === 'POST' && /^\/api\/user\/(login|register)$/.test(req.path)
  },
  {
    name: 'kb-upload',
    windowMs: 60 * 1000,
    max: 10,
    message: '知识库上传过于频繁，请稍后再试',
    match: (req) => req.method === 'POST' && req.path === '/api/kb/upload'
  },
  {
    name: 'ai',
    windowMs: 60 * 1000,
    max: 20,
    message: 'AI 提问过于频繁，请稍后再试',
    match: (req) => req.method === 'POST' && (req.path === '/api/chat/ai' || req.path === '/api/kb/ask')
  },
  {
    name: 'write',
    windowMs: 60 * 1000,
    max: 60,
    message: '操作过于频繁，请稍后再试',
    match: (req) => ['POST', 'PUT', 'DELETE'].includes(req.method) && req.path.startsWith('/api')
  }
];

/** 计数桶：key = 规则名 + IP */
const zhaoBuckets = new Map();

// 每 5 分钟清理一次过期桶，unref 保证不阻塞进程退出
const zhaoCleaner = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of zhaoBuckets) {
    if (bucket.resetAt <= now) {
      zhaoBuckets.delete(key);
    }
  }
}, 5 * 60 * 1000);
if (typeof zhaoCleaner.unref === 'function') {
  zhaoCleaner.unref();
}

/** 限流中间件 */
function zhaoRateLimit(req, res, next) {
  if (!req.path.startsWith('/api')) {
    return next();
  }
  const rule = ZHAO_RULES.find((item) => item.match(req));
  if (!rule) {
    return next();
  }

  const now = Date.now();
  const key = `${rule.name}:${req.ip || 'unknown'}`;
  let bucket = zhaoBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + rule.windowMs };
    zhaoBuckets.set(key, bucket);
  }
  bucket.count += 1;

  if (bucket.count > rule.max) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    console.warn(`[限流] ${rule.name} ${req.method} ${req.originalUrl} 超过 ${rule.max} 次/窗口，IP=${req.ip}`);
    return res.status(429).json({ code: 429, message: `${rule.message}（${retryAfter} 秒后重试）`, data: null });
  }
  return next();
}

module.exports = { zhaoRateLimit, ZHAO_RULES };
