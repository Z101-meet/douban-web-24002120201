/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/export-sql.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：导出数据库为 SQL 文件（提交物「数据库导出」）。生成根目录
 *       24002120201-赵国庆.sql，含建表语句（按执行顺序）与全部测试数据 INSERT，
 *       可据此完整重建数据库。
 */
const fs = require('fs');
const path = require('path');
const { zhaoGetDb } = require('./database');
const { ZHAO_TABLE_NAMES } = require('./schema');

const ZHAO_SQL_FILE = path.join(__dirname, '..', '..', '24002120201-赵国庆.sql');

/** SQL 值转义：字符串单引号加倍，null 输出 NULL */
function zhaoToSqlValue(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  if (typeof value === 'number') {
    return String(value);
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function zhaoExportSql() {
  const db = zhaoGetDb();
  const lines = [];

  lines.push('-- =============================================================');
  lines.push('-- 《高级网页设计I》三级项目 —— 豆瓣 PC 端模仿与制作');
  lines.push('-- 姓名：赵国庆    学号：24002120201    班级：计算机24001');
  lines.push('-- 导出时间：' + new Date().toISOString().slice(0, 19).replace('T', ' '));
  lines.push('-- 数据库：SQLite    说明：按本文件顺序执行即可完整重建数据库');
  lines.push('-- 说明：本文件由 backend/db/export-sql.js 从 backend/data/zhao_douban.db 自动导出');
  lines.push('-- =============================================================');
  lines.push('');
  lines.push('PRAGMA foreign_keys = OFF;');
  lines.push('BEGIN TRANSACTION;');
  lines.push('');

  for (const tableName of ZHAO_TABLE_NAMES) {
    const createSql = db
      .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?")
      .get(tableName);
    if (!createSql || !createSql.sql) {
      continue;
    }
    lines.push(`-- ---------- 表：${tableName} ----------`);
    lines.push('DROP TABLE IF EXISTS ' + tableName + ';');
    lines.push(createSql.sql + ';');
    lines.push('');

    const rows = db.prepare(`SELECT * FROM ${tableName}`).all();
    if (rows.length === 0) {
      lines.push(`-- ${tableName}：无数据`);
      lines.push('');
      continue;
    }
    const columns = Object.keys(rows[0]);
    const insertPrefix = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES `;
    for (const row of rows) {
      const values = columns.map((column) => zhaoToSqlValue(row[column])).join(', ');
      lines.push(`${insertPrefix}(${values});`);
    }
    lines.push(`-- ${tableName}：共 ${rows.length} 条测试数据`);
    lines.push('');
  }

  // 索引
  const indexRows = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'index' AND sql IS NOT NULL ORDER BY name")
    .all();
  if (indexRows.length > 0) {
    lines.push('-- ---------- 索引 ----------');
    for (const item of indexRows) {
      lines.push(item.sql + ';');
    }
    lines.push('');
  }

  lines.push('COMMIT;');
  lines.push('');

  fs.writeFileSync(ZHAO_SQL_FILE, lines.join('\n'), 'utf8');
  return ZHAO_SQL_FILE;
}

if (require.main === module) {
  const file = zhaoExportSql();
  console.log('SQL 导出完成：', file);
}

module.exports = { zhaoExportSql };
