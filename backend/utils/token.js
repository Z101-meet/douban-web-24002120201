/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/token.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录态 token 的签发与校验（HMAC-SHA256 签名 + 过期时间），
 *       前端存 localStorage，请求时通过 Authorization: Bearer <token> 携带。
 */
const crypto = require('crypto');
const zhaoConfig = require('../config');

function zhaoBase64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function zhaoSign(content) {
  return crypto
    .createHmac('sha256', zhaoConfig.tokenSecret)
    .update(content)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** 签发 token，payload 至少包含 user_id */
function zhaoCreateToken(payload) {
  const body = {
    ...payload,
    exp: Date.now() + zhaoConfig.tokenExpires * 1000
  };
  const content = zhaoBase64Url(JSON.stringify(body));
  return `${content}.${zhaoSign(content)}`;
}

/** 校验 token，合法返回 payload，非法返回 null */
function zhaoVerifyToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [content, signature] = parts;
  const expect = zhaoSign(content);
  if (signature.length !== expect.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expect))) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(content.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch (error) {
    return null;
  }
}

module.exports = { zhaoCreateToken, zhaoVerifyToken };
