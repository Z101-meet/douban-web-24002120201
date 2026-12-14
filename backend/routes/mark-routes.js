/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/mark-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：观看标记接口 —— 想看 / 在看 / 看过（图书为想读 / 在读 / 读过）。
 *       路径：/api/mark/status（查询当前用户对某条目的标记，未登录返回空）、
 *             /api/mark/set（设置或取消标记，需登录）
 */
const express = require('express');
const { zhaoGetDb } = require('../db/database');
const { zhaoSendOk, zhaoSendFail } = require('../utils/response');
const { zhaoRequireAuth, zhaoOptionalAuth } = require('../middleware/auth');

const router = express.Router();

/** 允许的标记状态 */
const ZHAO_MARK_STATUS = ['wish', 'doing', 'done'];

/** 查询标记状态：详情页初始化三个按钮的高亮 */
router.get('/status', zhaoOptionalAuth, (req, res) => {
  const itemId = Number(req.query.id);
  const itemType = req.query.type === 'book' ? 'book' : 'movie';
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  if (!req.zhaoUser) {
    return zhaoSendOk(res, { status: '', login: false });
  }
  const db = zhaoGetDb();
  const row = db
    .prepare('SELECT status FROM zhao_marks WHERE user_id = ? AND item_type = ? AND item_id = ?')
    .get(req.zhaoUser.user_id, itemType, itemId);
  return zhaoSendOk(res, { status: row ? row.status : '', login: true });
});

/** 设置标记：再次点击同一状态视为取消（豆瓣的交互习惯） */
router.post('/set', zhaoRequireAuth, (req, res) => {
  const { id, type = 'movie', status = '' } = req.body || {};
  const itemId = Number(id);
  const itemType = type === 'book' ? 'book' : 'movie';
  if (!itemId) {
    return zhaoSendFail(res, '缺少有效的条目 id');
  }
  if (!ZHAO_MARK_STATUS.includes(status)) {
    return zhaoSendFail(res, '标记状态不合法');
  }

  const db = zhaoGetDb();
  const userId = req.zhaoUser.user_id;
  const exists = db
    .prepare('SELECT mark_id, status FROM zhao_marks WHERE user_id = ? AND item_type = ? AND item_id = ?')
    .get(userId, itemType, itemId);
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

  if (exists && exists.status === status) {
    db.prepare('DELETE FROM zhao_marks WHERE mark_id = ?').run(exists.mark_id);
    return zhaoSendOk(res, { status: '' }, '已取消标记');
  }
  if (exists) {
    db.prepare('UPDATE zhao_marks SET status = ?, updated_at = ? WHERE mark_id = ?').run(status, now, exists.mark_id);
    return zhaoSendOk(res, { status }, '标记已更新');
  }
  db.prepare(
    'INSERT INTO zhao_marks (user_id, item_type, item_id, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, itemType, itemId, status, now, now);
  return zhaoSendOk(res, { status }, '标记成功');
});

module.exports = router;
