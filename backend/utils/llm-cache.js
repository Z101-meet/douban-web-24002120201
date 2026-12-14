/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/llm-cache.js
 * 创建时间：2026-12-15
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型回答的进程内缓存（零第三方依赖）。
 *       1. 只缓存单轮提问的「大模型成功回答」，多轮对话不缓存，避免上下文错位；
 *       2. 键由「场景 + 模型 + 问题 + 知识库版本」哈希得到，知识库增删文件后自动失效；
 *       3. TTL 10 分钟、最多 60 条，超出后按插入顺序淘汰最旧的一条。
 */
const crypto = require('crypto');

const ZHAO_CACHE_TTL = 10 * 60 * 1000;
const ZHAO_CACHE_MAX = 60;
const zhaoCache = new Map();

/** 生成缓存键（sha1，避免键过长） */
function zhaoCacheKey(parts) {
  return crypto.createHash('sha1').update(JSON.stringify(parts)).digest('hex');
}

/** 读取缓存，过期自动删除 */
function zhaoCacheGet(key) {
  const item = zhaoCache.get(key);
  if (!item) {
    return null;
  }
  if (item.expireAt <= Date.now()) {
    zhaoCache.delete(key);
    return null;
  }
  return item.value;
}

/** 写入缓存，超过上限淘汰最早插入的一条 */
function zhaoCacheSet(key, value) {
  if (zhaoCache.size >= ZHAO_CACHE_MAX) {
    const oldestKey = zhaoCache.keys().next().value;
    zhaoCache.delete(oldestKey);
  }
  zhaoCache.set(key, { value, expireAt: Date.now() + ZHAO_CACHE_TTL });
}

/** 缓存概况（便于日志与调试） */
function zhaoCacheStats() {
  return { size: zhaoCache.size, max: ZHAO_CACHE_MAX, ttl: ZHAO_CACHE_TTL };
}

module.exports = { zhaoCacheKey, zhaoCacheGet, zhaoCacheSet, zhaoCacheStats };
