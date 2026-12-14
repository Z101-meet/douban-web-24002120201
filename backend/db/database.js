/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/database.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：SQLite 数据库连接（使用 Node 内置 node:sqlite，无需编译第三方依赖）。
 *       数据库文件位于 backend/data/zhao_douban.db，该目录与 .db 文件不纳入 Git。
 */
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const ZHAO_DB_DIR = path.join(__dirname, '..', 'data');
const ZHAO_DB_FILE = path.join(ZHAO_DB_DIR, 'zhao_douban.db');

let zhaoDbInstance = null;

/** 获取数据库实例（单例），自动创建数据目录并开启外键约束 */
function zhaoGetDb() {
  if (zhaoDbInstance) {
    return zhaoDbInstance;
  }
  if (!fs.existsSync(ZHAO_DB_DIR)) {
    fs.mkdirSync(ZHAO_DB_DIR, { recursive: true });
  }
  zhaoDbInstance = new DatabaseSync(ZHAO_DB_FILE);
  zhaoDbInstance.exec('PRAGMA foreign_keys = ON;');
  return zhaoDbInstance;
}

module.exports = { zhaoGetDb, ZHAO_DB_FILE, ZHAO_DB_DIR };
