/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：config.js
 * 创建时间：2026-12-14  最后修改：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：读取 backend/.env 环境变量（无第三方依赖），提供统一配置出口。
 *       大模型支持配置多个 OpenAI 兼容提供商：
 *         第 1 个：ZHAO_LLM_MODEL / ZHAO_LLM_API_KEY（BaseURL 取 ZHAO_LLM_BASE_URL）
 *         第 N 个：ZHAO_LLM_PROVIDER_<N>_MODEL / _API_KEY / _LABEL / _BASE_URL（N ≥ 2）
 *       前端只拿到 id 与名称，密钥永远不出后端。
 */
const fs = require('fs');
const path = require('path');

/** 解析 .env 中的值：去引号、去行尾注释 */
function zhaoParseEnvValue(raw) {
  let value = String(raw || '').trim();
  if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
    return value.slice(1, -1);
  }
  // 仅把「空白 + #」之后的内容当注释，避免误伤 URL / 密钥中的 # 之外的正常字符
  const commentIndex = value.search(/\s#/);
  if (commentIndex !== -1) {
    value = value.slice(0, commentIndex).trim();
  }
  return value;
}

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
    const value = zhaoParseEnvValue(text.slice(index + 1));
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

zhaoLoadEnv();

/** 默认 BaseURL：七牛云 AI 推理服务的 OpenAI 兼容地址（以控制台为准） */
const ZHAO_DEFAULT_BASE_URL = 'https://openai.qiniu.com/v1';
const zhaoBaseUrl = process.env.ZHAO_LLM_BASE_URL || ZHAO_DEFAULT_BASE_URL;

/**
 * 组装大模型提供商列表
 * @returns {Array<{id:string,label:string,model:string,baseUrl:string,apiKey:string}>}
 */
function zhaoBuildProviders() {
  const providers = [];

  if (process.env.ZHAO_LLM_MODEL) {
    providers.push({
      id: 'p1',
      label: process.env.ZHAO_LLM_PROVIDER_1_LABEL || process.env.ZHAO_LLM_MODEL,
      model: process.env.ZHAO_LLM_MODEL,
      baseUrl: process.env.ZHAO_LLM_PROVIDER_1_BASE_URL || zhaoBaseUrl,
      apiKey: process.env.ZHAO_LLM_API_KEY || ''
    });
  }

  // 扫描 ZHAO_LLM_PROVIDER_<N>_MODEL（N ≥ 2），按序号排序
  const indexes = Object.keys(process.env)
    .map((key) => {
      const matched = key.match(/^ZHAO_LLM_PROVIDER_(\d+)_MODEL$/);
      return matched ? Number(matched[1]) : 0;
    })
    .filter((index) => index >= 2)
    .sort((a, b) => a - b);

  for (const index of indexes) {
    const model = process.env[`ZHAO_LLM_PROVIDER_${index}_MODEL`] || '';
    if (!model) {
      continue;
    }
    providers.push({
      id: `p${index}`,
      label: process.env[`ZHAO_LLM_PROVIDER_${index}_LABEL`] || model,
      model,
      baseUrl: process.env[`ZHAO_LLM_PROVIDER_${index}_BASE_URL`] || zhaoBaseUrl,
      apiKey: process.env[`ZHAO_LLM_PROVIDER_${index}_API_KEY`] || ''
    });
  }

  return providers;
}

const zhaoProviders = zhaoBuildProviders();

/** 按 id 取提供商；找不到或该提供商未配置密钥时回退到第一个可用的 */
function zhaoPickProvider(id) {
  const target = zhaoProviders.find((item) => item.id === id);
  if (target && target.apiKey) {
    return target;
  }
  return zhaoProviders.find((item) => item.apiKey) || zhaoProviders[0] || null;
}

const zhaoConfig = {
  port: Number(process.env.PORT) || 3000,
  tokenSecret: process.env.ZHAO_TOKEN_SECRET || 'zhao-douban-24002120201-secret',
  tokenExpires: 7200,
  llm: {
    baseUrl: zhaoBaseUrl,
    model: zhaoProviders[0] ? zhaoProviders[0].model : '',
    apiKey: zhaoProviders[0] ? zhaoProviders[0].apiKey : '',
    providers: zhaoProviders,
    pick: zhaoPickProvider
  }
};

module.exports = zhaoConfig;
