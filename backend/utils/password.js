/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/password.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户密码加密存储（评分项「密码加密存储」高阶功能）。
 *       采用 Node 内置 crypto 的 scrypt 算法加盐哈希，数据库中不保存明文密码。
 */
const crypto = require('crypto');

/** 生成密码哈希，格式：scrypt$盐$哈希 */
function zhaoHashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

/** 校验密码，使用时间安全的比较方式 */
function zhaoVerifyPassword(plain, stored) {
  if (!stored) {
    return false;
  }
  const parts = String(stored).split('$');
  if (parts.length !== 3) {
    return false;
  }
  const [, salt, hash] = parts;
  const test = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  const bufferA = Buffer.from(test, 'hex');
  const bufferB = Buffer.from(hash, 'hex');
  if (bufferA.length !== bufferB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufferA, bufferB);
}

module.exports = { zhaoHashPassword, zhaoVerifyPassword };
