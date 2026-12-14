/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/user-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户接口 —— 图形验证码、注册、登录、当前用户信息、资料修改。
 *       密码使用 scrypt 加盐哈希存储；登录返回 HMAC 签名 token 供前端保持登录态。
 *       路径：/api/user/captcha、/api/user/register、/api/user/login、/api/user/info
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail } = require('../utils/response');
const { zhaoHashPassword, zhaoVerifyPassword } = require('../utils/password');
const { zhaoCreateToken } = require('../utils/token');
const { zhaoCreateCaptcha, zhaoCheckCaptcha } = require('../utils/captcha');
const { zhaoRequireAuth } = require('../middleware/auth');

const router = express.Router();

const ZHAO_USERNAME_REG = /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/;
const ZHAO_PASSWORD_REG = /^(?=.*[a-zA-Z])(?=.*\d)[^\s]{6,20}$/;
const ZHAO_EMAIL_REG = /^[\w.-]+@[\w-]+\.[\w.]+$/;
const ZHAO_PHONE_REG = /^1[3-9]\d{9}$/;

/** 图形验证码：返回验证码 id 与 SVG 图片 */
router.get('/captcha', (req, res) => {
  const captcha = zhaoCreateCaptcha();
  zhaoSendOk(res, { captcha_id: captcha.captchaId, svg: captcha.svg, expire: 120 });
});

/** 注册：用户名唯一、密码强度、邮箱/手机号格式校验 */
router.post('/register', (req, res) => {
  const { username = '', password = '', nickname = '', email = '', phone = '' } = req.body || {};
  const name = String(username).trim();

  if (!ZHAO_USERNAME_REG.test(name)) {
    return zhaoSendFail(res, '用户名需以字母开头，4-16 位字母、数字或下划线');
  }
  if (!ZHAO_PASSWORD_REG.test(String(password))) {
    return zhaoSendFail(res, '密码需 6-20 位，且同时包含字母与数字');
  }
  if (email && !ZHAO_EMAIL_REG.test(String(email))) {
    return zhaoSendFail(res, '邮箱格式不正确');
  }
  if (phone && !ZHAO_PHONE_REG.test(String(phone))) {
    return zhaoSendFail(res, '手机号格式不正确');
  }

  const db = zhaoGetDb();
  const exists = db.prepare('SELECT user_id FROM zhao_users WHERE username = ?').get(name);
  if (exists) {
    return zhaoSendFail(res, '该用户名已被注册');
  }

  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const createdAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const result = db
    .prepare('INSERT INTO zhao_users (username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(
      name,
      zhaoHashPassword(password),
      String(nickname).trim() || name,
      String(email).trim(),
      String(phone).trim(),
      'images/avatar/avatar-default.svg',
      'user',
      1,
      createdAt
    );

  return zhaoSendOk(res, { user_id: Number(result.lastInsertRowid), username: name }, '注册成功');
});

/** 登录：校验验证码 + 密码，返回 token 与用户信息 */
router.post('/login', (req, res) => {
  const { username = '', password = '', captcha_id = '', captcha_code = '' } = req.body || {};

  if (!zhaoCheckCaptcha(captcha_id, captcha_code)) {
    return zhaoSendFail(res, '图形验证码错误或已过期');
  }

  const db = zhaoGetDb();
  const user = db.prepare('SELECT * FROM zhao_users WHERE username = ?').get(String(username).trim());
  if (!user || !zhaoVerifyPassword(password, user.password)) {
    return zhaoSendFail(res, '用户名或密码错误');
  }
  if (user.status !== 1) {
    return zhaoSendFail(res, '账号已被禁用，请联系管理员');
  }

  const token = zhaoCreateToken({ user_id: user.user_id, username: user.username, role: user.role });
  return zhaoSendOk(
    res,
    {
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        nickname: user.nickname,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role,
        created_at: user.created_at
      }
    },
    '登录成功'
  );
});

/** 当前登录用户信息 */
router.get('/info', zhaoRequireAuth, (req, res) => {
  const db = zhaoGetDb();
  const favoriteCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_favorites WHERE user_id = ?').get(req.zhaoUser.user_id).c;
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM zhao_reviews WHERE user_id = ?').get(req.zhaoUser.user_id).c;
  zhaoSendOk(res, { ...req.zhaoUser, favorite_count: favoriteCount, review_count: reviewCount });
});

/** 修改个人资料（昵称、邮箱、手机号、头像） */
router.put('/info', zhaoRequireAuth, (req, res) => {
  const { nickname = '', email = '', phone = '', avatar = '' } = req.body || {};
  if (email && !ZHAO_EMAIL_REG.test(String(email))) {
    return zhaoSendFail(res, '邮箱格式不正确');
  }
  if (phone && !ZHAO_PHONE_REG.test(String(phone))) {
    return zhaoSendFail(res, '手机号格式不正确');
  }
  const db = zhaoGetDb();
  db.prepare('UPDATE zhao_users SET nickname = ?, email = ?, phone = ?, avatar = ? WHERE user_id = ?').run(
    String(nickname).trim() || req.zhaoUser.nickname,
    String(email).trim(),
    String(phone).trim(),
    String(avatar).trim() || req.zhaoUser.avatar,
    req.zhaoUser.user_id
  );
  const user = db
    .prepare('SELECT user_id, username, nickname, email, phone, avatar, role, created_at FROM zhao_users WHERE user_id = ?')
    .get(req.zhaoUser.user_id);
  zhaoSendOk(res, user, '资料已更新');
});

module.exports = router;
