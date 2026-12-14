/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：config.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：读取 backend/.env 环境变量（无第三方依赖），提供统一配置出口。
 */
const fs = require('fs');
const path = require('path');

/** 解析 .env 文件并写入 process.env（已存在的环境变量不覆盖） */
function zhaoLoadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const text = line.trim();
    if (!text || text.startsWith('#')) {
      continue;
    }
    const index = text.indexOf('=');
    if (index === -1) {
      continue;
    }
    const key = text.slice(0, index).trim();
    const value = text.slice(index + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

zhaoLoadEnv();

const zhaoConfig = {
  port: Number(process.env.PORT) || 3000,
  tokenSecret: process.env.ZHAO_TOKEN_SECRET || 'zhao-douban-24002120201-secret',
  tokenExpires: 7200,
  llm: {
    baseUrl: process.env.ZHAO_LLM_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: process.env.ZHAO_LLM_MODEL || 'qwen-plus',
    apiKey: process.env.ZHAO_LLM_API_KEY || ''
  }
};

module.exports = zhaoConfig;
