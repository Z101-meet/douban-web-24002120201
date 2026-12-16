/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/kb-store.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 知识库（RAG）数据存取层。
 *       1. zhaoEnsureKb()：启动时创建知识库表，并按文件名补齐缺失的预置知识库文件（共 8 个）；
 *       2. zhaoInsertKbFile()：把解析后的文本切块，写入文件表与片段表；
 *       3. 列表 / 删除 / 全量片段查询，供检索问答使用。
 */
const fs = require('fs');
const path = require('path');
const { zhaoGetDb } = require('./database');
const { ZHAO_KB_SCHEMA_SQL } = require('./schema');
const { zhaoExtractText, zhaoChunkText } = require('../utils/kb-text');

/** 预置知识库源文件目录与文件清单（随项目一起提交，可直接查看正文） */
const ZHAO_KB_SOURCE_DIR = path.join(__dirname, '..', 'kb-source');
const ZHAO_KB_SOURCE_FILES = [
  '豆瓣模仿站使用指南.txt',
  '常见问题FAQ.md',
  '项目目录与命名规范.md',
  '接口与响应格式说明.md',
  '数据库设计说明.md',
  '后台管理操作指南.txt',
  '发布与部署指南.md',
  '演示与答辩准备.txt'
];

/** 统一时间格式：yyyy-mm-dd hh:mm:ss */
function zhaoNow() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

/** 创建知识库相关表（已存在则跳过），用于旧数据库平滑升级 */
function zhaoEnsureKbTables() {
  zhaoGetDb().exec(ZHAO_KB_SCHEMA_SQL);
}

/**
 * 写入一个知识库文件：先落文件表，再把切块结果批量写入片段表
 * @param {{fileName:string,fileType:string,fileSize:number,text:string,source?:string}} payload
 * @returns {{file_id:number,file_name:string,file_type:string,file_size:number,chunk_count:number,char_count:number,source:string,created_at:string}}
 */
function zhaoInsertKbFile(payload) {
  const db = zhaoGetDb();
  const fileName = String(payload.fileName || '未命名文件').slice(0, 120);
  const fileType = String(payload.fileType || 'txt').slice(0, 12);
  const fileSize = Math.max(0, Number(payload.fileSize) || 0);
  const source = payload.source === 'preset' ? 'preset' : 'upload';
  const text = String(payload.text || '');
  const chunks = zhaoChunkText(text);
  if (!chunks.length) {
    throw new Error('文件内容过短，切块后没有可入库的片段');
  }
  const createdAt = zhaoNow();

  const insertFile = db.prepare(
    'INSERT INTO zhao_kb_files (file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const result = insertFile.run(fileName, fileType, fileSize, chunks.length, text.length, source, createdAt);
  const fileId = Number(result.lastInsertRowid);

  const insertChunk = db.prepare(
    'INSERT INTO zhao_kb_chunks (file_id, chunk_index, content, char_count, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  chunks.forEach((chunk, index) => {
    insertChunk.run(fileId, index + 1, chunk, chunk.length, createdAt);
  });

  return {
    file_id: fileId,
    file_name: fileName,
    file_type: fileType,
    file_size: fileSize,
    chunk_count: chunks.length,
    char_count: text.length,
    source,
    created_at: createdAt
  };
}

/**
 * 写入预置知识库文件：只补充尚未入库的预置文件，已有数据（含用户上传）不受影响
 * @returns {Array} 新写入的文件
 */
function zhaoSeedPresetKb() {
  const db = zhaoGetDb();
  const existed = db
    .prepare("SELECT file_name FROM zhao_kb_files WHERE source = 'preset'")
    .all()
    .map((row) => row.file_name);

  const created = [];
  for (const fileName of ZHAO_KB_SOURCE_FILES) {
    if (existed.includes(fileName)) {
      continue;
    }
    const fullPath = path.join(ZHAO_KB_SOURCE_DIR, fileName);
    if (!fs.existsSync(fullPath)) {
      continue;
    }
    const buffer = fs.readFileSync(fullPath);
    const parsed = zhaoExtractText(buffer, fileName);
    created.push(
      zhaoInsertKbFile({
        fileName,
        fileType: parsed.fileType,
        fileSize: buffer.length,
        text: parsed.text,
        source: 'preset'
      })
    );
  }
  return created;
}

/** 启动时调用：建表 + 空库写入预置文件 */
function zhaoEnsureKb() {
  zhaoEnsureKbTables();
  return zhaoSeedPresetKb();
}

/** 知识库文件列表（按上传时间倒序） */
function zhaoListKbFiles() {
  return zhaoGetDb()
    .prepare('SELECT file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at FROM zhao_kb_files ORDER BY file_id DESC')
    .all();
}

/** 单个知识库文件 */
function zhaoGetKbFile(fileId) {
  return zhaoGetDb()
    .prepare('SELECT * FROM zhao_kb_files WHERE file_id = ?')
    .get(Number(fileId));
}

/** 删除知识库文件（外键级联删除片段；node:sqlite 需手动级联，这里显式删两次） */
function zhaoDeleteKbFile(fileId) {
  const db = zhaoGetDb();
  const file = zhaoGetKbFile(fileId);
  if (!file) {
    return null;
  }
  db.prepare('DELETE FROM zhao_kb_chunks WHERE file_id = ?').run(Number(fileId));
  db.prepare('DELETE FROM zhao_kb_files WHERE file_id = ?').run(Number(fileId));
  return file;
}

/** 全量片段（含所属文件名），检索时在内存中打分 */
function zhaoListKbChunks() {
  return zhaoGetDb()
    .prepare(
      `SELECT c.chunk_id, c.file_id, c.chunk_index, c.content, f.file_name, f.file_type
       FROM zhao_kb_chunks c
       JOIN zhao_kb_files f ON f.file_id = c.file_id
       ORDER BY c.file_id, c.chunk_index`
    )
    .all();
}

module.exports = {
  ZHAO_KB_SOURCE_DIR,
  ZHAO_KB_SOURCE_FILES,
  zhaoEnsureKb,
  zhaoEnsureKbTables,
  zhaoInsertKbFile,
  zhaoSeedPresetKb,
  zhaoListKbFiles,
  zhaoGetKbFile,
  zhaoDeleteKbFile,
  zhaoListKbChunks
};
