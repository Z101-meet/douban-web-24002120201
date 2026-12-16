/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/seed-useful.js
 * 创建时间：2026-12-16
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：短评「有用」测试数据生成。
 *       1. 依据 zhao_reviews.useful_count 为短评生成 zhao_review_useful 记录（每条短评最多 11 人）；
 *       2. 生成后回写 useful_count，保证「短评上的有用数」与记录表严格一致；
 *       3. 同一短评同一用户只有一条记录（依赖联合唯一索引 + 插入前判重），可重复执行。
 */
const { zhaoGetDb } = require('./database');

/** 在短评时间基础上叠加分钟偏移，模拟真实点赞时间 */
function zhaoUsefulTime(baseTime, offsetMinutes) {
  const matched = String(baseTime || '').match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!matched) {
    return String(baseTime || '');
  }
  const [, y, m, d, h, i, s] = matched;
  const date = new Date(Number(y), Number(m) - 1, Number(d), Number(h), Number(i), Number(s));
  date.setMinutes(date.getMinutes() + offsetMinutes);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

/**
 * 生成 / 补齐短评有用记录
 * @returns {number} 本次新增的记录数
 */
function zhaoSeedReviewUseful() {
  const db = zhaoGetDb();
  const userIds = db.prepare('SELECT user_id FROM zhao_users ORDER BY user_id').all().map((row) => row.user_id);
  if (userIds.length < 2) {
    return 0;
  }
  const reviews = db.prepare('SELECT review_id, user_id, useful_count, created_at FROM zhao_reviews ORDER BY review_id').all();
  const countStmt = db.prepare('SELECT COUNT(*) AS c FROM zhao_review_useful WHERE review_id = ?');
  const existsStmt = db.prepare('SELECT 1 AS x FROM zhao_review_useful WHERE review_id = ? AND user_id = ?');
  const insertStmt = db.prepare('INSERT INTO zhao_review_useful (review_id, user_id, created_at) VALUES (?, ?, ?)');
  const updateStmt = db.prepare('UPDATE zhao_reviews SET useful_count = ? WHERE review_id = ?');

  let added = 0;
  // 说明：本项目 database.js 封装的是 node:sqlite，没有 transaction 辅助方法；
  // 这里用显式 BEGIN / COMMIT 保证批量写入的原子性。
  db.exec('BEGIN');
  try {
    for (const review of reviews) {
      const current = countStmt.get(review.review_id).c;
      // 目标数取「声明的有用数」与现有记录数的较大值，且不超过可点赞的其他用户数
      const target = Math.min(Math.max(Number(review.useful_count) || 0, current), userIds.length - 1);
      let total = current;
      let offset = 1;
      for (const userId of userIds) {
        if (total >= target) {
          break;
        }
        if (userId === review.user_id || existsStmt.get(review.review_id, userId)) {
          continue;
        }
        insertStmt.run(review.review_id, userId, zhaoUsefulTime(review.created_at, offset * 37));
        total += 1;
        offset += 1;
      }
      if (total !== review.useful_count) {
        updateStmt.run(total, review.review_id);
      }
      added += total - current;
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return added;
}

/** 启动时调用：仅当记录表为空时生成，避免覆盖用户真实点赞 */
function zhaoEnsureUseful() {
  const count = zhaoGetDb().prepare('SELECT COUNT(*) AS c FROM zhao_review_useful').get().c;
  if (count > 0) {
    return 0;
  }
  return zhaoSeedReviewUseful();
}

module.exports = { zhaoSeedReviewUseful, zhaoEnsureUseful };
