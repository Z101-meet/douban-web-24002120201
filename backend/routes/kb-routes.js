/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：routes/kb-routes.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 知识库（RAG）接口。
 *       1. POST /api/kb/upload：前端把文件读成 Base64 提交，后端解析 doc / docx / ppt / pptx / txt / md，
 *          切块后写入知识库文件表与片段表（同名文件自动覆盖）；
 *       2. GET  /api/kb/list：知识库文件列表（含片段数）；
 *       3. DELETE /api/kb/file/:id：删除知识库文件（需登录，防止误删预置文件）；
 *       4. POST /api/kb/ask：先按关键词检索片段（打分取前 3），拼成上下文交给大模型回答，
 *          未配置密钥或调用失败时直接返回检索到的片段原文；
 *       5. 发送给大模型与接收自大模型的数据均打印到后端控制台。
 */
const express = require('express');
const zhaoConfig = require('../config');
const { zhaoSendOk, zhaoSendFail } = require('../utils/response');
const { zhaoExtractText, zhaoKeywords, zhaoScoreChunk } = require('../utils/kb-text');
const { zhaoChatCompletion } = require('../utils/llm');
const { zhaoRequireAuth } = require('../middleware/auth');
const {
  zhaoListKbFiles,
  zhaoInsertKbFile,
  zhaoDeleteKbFile,
  zhaoListKbChunks
} = require('../db/kb-store');

const router = express.Router();

/** 单文件上限 5MB（Base64 传输后约 6.7MB，服务端 JSON 上限已放宽到 12MB） */
const ZHAO_MAX_FILE_SIZE = 5 * 1024 * 1024;

/** 知识库文件列表 */
router.get('/list', (req, res) => {
  const files = zhaoListKbFiles();
  const chunkTotal = files.reduce((total, file) => total + Number(file.chunk_count || 0), 0);
  zhaoSendOk(res, { total: files.length, chunkTotal, list: files });
});

/** 上传知识库文件（Base64 JSON 提交，避免引入 multer 等第三方依赖） */
router.post('/upload', (req, res) => {
  const body = req.body || {};
  const fileName = String(body.name || '').trim();
  const content = String(body.content || '');

  if (!fileName) {
    return zhaoSendFail(res, '缺少文件名');
  }
  if (!content) {
    return zhaoSendFail(res, '文件内容为空，请重新选择文件');
  }

  const matched = content.match(/^data:[^;]+;base64,(.*)$/s);
  const base64 = matched ? matched[1] : content;
  let buffer = null;
  try {
    buffer = Buffer.from(base64, 'base64');
  } catch (error) {
    return zhaoSendFail(res, '文件内容不是合法的 Base64 编码');
  }
  if (!buffer || !buffer.length) {
    return zhaoSendFail(res, '文件内容解析失败，请重新选择文件');
  }
  if (buffer.length > ZHAO_MAX_FILE_SIZE) {
    return zhaoSendFail(res, '文件超过 5MB，请压缩或拆分后再上传');
  }

  let parsed = null;
  try {
    parsed = zhaoExtractText(buffer, fileName);
  } catch (error) {
    console.warn(`[知识库上传] 解析失败：${fileName} - ${error.message}`);
    return zhaoSendFail(res, error.message);
  }

  // 同名文件覆盖：先删除旧记录，避免知识库里出现两份同名文件
  const existed = zhaoListKbFiles().find((file) => file.file_name === fileName);
  if (existed) {
    zhaoDeleteKbFile(existed.file_id);
    console.log(`[知识库上传] 已覆盖同名文件：${fileName}（file_id=${existed.file_id}）`);
  }

  const file = zhaoInsertKbFile({
    fileName,
    fileType: parsed.fileType,
    fileSize: buffer.length,
    text: parsed.text,
    source: 'upload'
  });

  console.log(`[知识库上传] ${file.file_name} 类型=${file.file_type} 大小=${file.file_size} 字节 字数=${file.char_count} 片段=${file.chunk_count}`);
  zhaoSendOk(res, { file, preview: parsed.text.slice(0, 160) }, '文件已解析并加入知识库');
});

/** 删除知识库文件（需登录） */
router.delete('/file/:id', zhaoRequireAuth, (req, res) => {
  const deleted = zhaoDeleteKbFile(req.params.id);
  if (!deleted) {
    return zhaoSendFail(res, '知识库文件不存在或已被删除');
  }
  console.log(`[知识库删除] ${deleted.file_name}（file_id=${deleted.file_id}，片段 ${deleted.chunk_count} 条）`);
  zhaoSendOk(res, { file_id: deleted.file_id, file_name: deleted.file_name }, '已从知识库移除');
});

/** 组装给大模型的知识库上下文 */
function zhaoBuildKbContext(hits) {
  return hits
    .map((hit, index) => `[${index + 1}] 《${hit.file_name}》第 ${hit.chunk_index} 段：${hit.content}`)
    .join('\n\n');
}

/** 无大模型时：直接把检索到的片段整理成回答 */
function zhaoLocalKbAnswer(question, hits) {
  if (!hits.length) {
    return `知识库中没有找到与「${question}」相关的内容。可以换一种说法提问，或先在右侧上传包含该内容的 docx / pptx / txt 文件。`;
  }
  const parts = hits.map((hit, index) => `${index + 1}. 《${hit.file_name}》第 ${hit.chunk_index} 段：${hit.content.slice(0, 180)}${hit.content.length > 180 ? '…' : ''}`);
  return `根据知识库检索到 ${hits.length} 段相关内容：\n${parts.join('\n')}`;
}

/** 基于知识库的问答 */
router.post('/ask', async (req, res) => {
  const body = req.body || {};
  const question = String(body.question || '').trim();
  if (!question) {
    return zhaoSendFail(res, '请输入要提问的问题');
  }

  const topK = Math.min(5, Math.max(1, Number(body.topK) || 3));
  const chunks = zhaoListKbChunks();
  if (!chunks.length) {
    return zhaoSendFail(res, '知识库还没有文件，请先上传 doc / docx / ppt / pptx / txt / md 文件');
  }

  const keywords = zhaoKeywords(question);
  const hits = chunks
    .map((chunk) => ({ ...chunk, score: zhaoScoreChunk(chunk.content, keywords, question) }))
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((chunk) => ({
      file_id: Number(chunk.file_id),
      file_name: chunk.file_name,
      chunk_index: Number(chunk.chunk_index),
      score: Number(chunk.score.toFixed(2)),
      content: chunk.content
    }));

  console.log(`\n[知识库检索] 问题=${question} 关键词=${keywords.slice(0, 12).join('/')} 命中=${hits.length} 条`);
  console.log('[知识库检索] 命中片段：', JSON.stringify(hits.map((hit) => ({ file: hit.file_name, 段: hit.chunk_index, 分数: hit.score })), null, 2));

  const provider = zhaoConfig.llm.pick(body.modelId);
  const history = (Array.isArray(body.history) ? body.history : [])
    .filter((item) => item && (item.role === 'user' || item.role === 'assistant') && item.content)
    .slice(-4)
    .map((item) => ({ role: item.role, content: String(item.content).slice(0, 400) }));

  if (!provider || !provider.apiKey) {
    console.log('[知识库问答] 未配置大模型密钥，直接返回检索片段');
    return zhaoSendOk(res, {
      answer: zhaoLocalKbAnswer(question, hits),
      source: 'local',
      model: '知识库检索',
      modelId: '',
      hits
    });
  }

  const contextText = hits.length ? zhaoBuildKbContext(hits) : '（知识库中没有检索到相关片段）';
  const messages = [
    {
      role: 'system',
      content: `你是「豆瓣 PC 端模仿站」的知识库问答助手。请只依据下方知识库片段回答，用中文、分点、不超过 200 字；片段中没有的信息要明确说明「知识库中没有相关说明」，不要编造。\n\n${contextText}`
    },
    ...history,
    { role: 'user', content: question }
  ];

  try {
    const result = await zhaoChatCompletion(provider, messages, { tag: '知识库问答', maxTokens: 600, temperature: 0.3 });
    return zhaoSendOk(res, {
      answer: result.reply,
      source: 'llm',
      model: result.model,
      modelId: provider.id,
      hits
    });
  } catch (error) {
    console.error('[知识库问答] 大模型调用失败，返回检索片段：', error.message);
    return zhaoSendOk(res, {
      answer: zhaoLocalKbAnswer(question, hits),
      source: 'local',
      model: '知识库检索',
      modelId: '',
      hits,
      notice: `大模型调用失败，已返回知识库检索结果：${error.message}`
    });
  }
});

module.exports = router;
