/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：services/kb-service.js
 * 创建时间：2026-12-15
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库检索的业务层（路由只做参数校验与响应组装）。
 *       检索策略：
 *       1. 关键词 = 中文二元组 + 英文数字整词，片段内命中次数累加，整句命中额外加权；
 *       2. 文件名命中关键词额外加权（每命中 1 个关键词 +3，最多 +9），便于按文档主题命中；
 *       3. 最低分阈值 2 分，过滤只是偶然撞到单个词的噪声片段；
 *       4. 同一文件最多保留 2 段，避免一个长文档霸榜，让引用来源更有代表性。
 */
const { zhaoListKbChunks } = require('../db/kb-store');
const { zhaoKeywords, zhaoScoreChunk } = require('../utils/kb-text');

const ZHAO_KB_MIN_SCORE = 2;
const ZHAO_KB_FILE_LIMIT = 2;

/**
 * 检索知识库片段
 * @param {string} question 用户问题
 * @param {number} topK 返回条数（1-5）
 * @returns {{hits:Array, keywords:string[], chunkTotal:number, version:string}}
 */
function zhaoRetrieveKb(question, topK = 3) {
  const chunks = zhaoListKbChunks();
  const keywords = zhaoKeywords(question);
  const scored = [];

  for (const chunk of chunks) {
    const contentScore = zhaoScoreChunk(chunk.content, keywords, question);
    const nameHits = keywords.reduce((total, keyword) => (
      String(chunk.file_name).toLowerCase().includes(keyword) ? total + 1 : total
    ), 0);
    const score = contentScore + Math.min(nameHits * 3, 9);
    if (score >= ZHAO_KB_MIN_SCORE) {
      scored.push({ ...chunk, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // 多样性控制：同一文件最多 2 段
  const perFile = new Map();
  const picked = [];
  for (const item of scored) {
    const used = perFile.get(item.file_id) || 0;
    if (used >= ZHAO_KB_FILE_LIMIT) {
      continue;
    }
    picked.push(item);
    perFile.set(item.file_id, used + 1);
    if (picked.length >= topK) {
      break;
    }
  }

  const hits = picked.map((item) => ({
    file_id: Number(item.file_id),
    file_name: item.file_name,
    chunk_index: Number(item.chunk_index),
    score: Number(item.score.toFixed(2)),
    content: item.content
  }));

  // 知识库版本：片段数与最大片段 id 变化即视为内容变化，用于让大模型缓存失效
  const maxChunkId = chunks.reduce((max, item) => Math.max(max, Number(item.chunk_id) || 0), 0);
  return { hits, keywords, chunkTotal: chunks.length, version: `${chunks.length}:${maxChunkId}` };
}

/** 组装给大模型的知识库上下文 */
function zhaoBuildKbContext(hits) {
  return hits
    .map((hit, index) => `[${index + 1}] 《${hit.file_name}》第 ${hit.chunk_index} 段：${hit.content}`)
    .join('\n\n');
}

/** 无大模型时：直接把检索到的片段整理成回答 */
function zhaoLocalKbAnswer(question, hits) {
  if (!hits.length) {
    return `知识库中没有找到与「${question}」相关的内容。可以换一种说法提问，或先在右侧上传包含该内容的 doc / docx / ppt / pptx / txt 文件。`;
  }
  const parts = hits.map((hit, index) => `${index + 1}. 《${hit.file_name}》第 ${hit.chunk_index} 段：${hit.content.slice(0, 180)}${hit.content.length > 180 ? '…' : ''}`);
  return `根据知识库检索到 ${hits.length} 段相关内容：\n${parts.join('\n')}`;
}

module.exports = {
  ZHAO_KB_MIN_SCORE,
  ZHAO_KB_FILE_LIMIT,
  zhaoRetrieveKb,
  zhaoBuildKbContext,
  zhaoLocalKbAnswer
};
