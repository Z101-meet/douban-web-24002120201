/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：middleware/auth.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录态鉴权中间件。解析请求头 Authorization: Bearer <token>，
 *       校验签名与有效期并查询用户；校验失败统一返回 HTTP 401 + code 401，
 *       前端据此拦截并跳转登录页（评分项「未登录访问管理接口被拦截」）。
 */
const { zhaoVerifyToken } = require('../utils/token');
const { zhaoSendUnauthorized, zhaoSendForbidden } = require('../utils/response');
const { zhaoGetDb } = require('../db/database');

/** 从请求头取出 token */
function zhaoGetBearerToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return '';
}

/** 必须登录 */
function zhaoRequireAuth(req, res, next) {
  const payload = zhaoVerifyToken(zhaoGetBearerToken(req));
  if (!payload) {
    return zhaoSendUnauthorized(res);
  }
  const db = zhaoGetDb();
  const user = db
    .prepare('SELECT user_id, username, nickname, email, phone, avatar, role, status, created_at FROM zhao_users WHERE user_id = ?')
    .get(payload.user_id);
  if (!user || user.status !== 1) {
    return zhaoSendUnauthorized(res, '账号不存在或已被禁用');
  }
  req.zhaoUser = user;
  return next();
}

/** 可选登录：有合法 token 就挂载用户，没有也放行（用于详情页判断是否已收藏） */
function zhaoOptionalAuth(req, res, next) {
  const payload = zhaoVerifyToken(zhaoGetBearerToken(req));
  if (payload) {
    const db = zhaoGetDb();
    const user = db
      .prepare('SELECT user_id, username, nickname, avatar, role, status FROM zhao_users WHERE user_id = ?')
      .get(payload.user_id);
    if (user && user.status === 1) {
      req.zhaoUser = user;
    }
  }
  return next();
}

/** 必须是管理员：登录校验通过后再校验 role，普通用户返回 HTTP 403 */
function zhaoRequireAdmin(req, res, next) {
  return zhaoRequireAuth(req, res, () => {
    if (!req.zhaoUser || req.zhaoUser.role !== 'admin') {
      return zhaoSendForbidden(res, '权限不足，仅管理员可执行该操作');
    }
    return next();
  });
}

module.exports = { zhaoRequireAuth, zhaoOptionalAuth, zhaoRequireAdmin };
