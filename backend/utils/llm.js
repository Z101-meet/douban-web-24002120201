/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/llm.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型统一调用封装（OpenAI 兼容协议）。
 *       1. 组装 messages 后调用 {baseUrl}/chat/completions，20 秒超时；
 *       2. 按课程要求把「发送给大模型的数据」和「接收到的数据」打印到后端控制台，
 *          密钥只显示掩码，绝不输出完整密钥；
 *       3. 返回回复文本与原始响应，调用方据此决定是否降级为站内检索。
 */

/** 密钥掩码：sk-22d6***8ced */
function zhaoMaskKey(apiKey) {
  const key = String(apiKey || '');
  if (!key) {
    return '(未配置)';
  }
  if (key.length <= 12) {
    return '***';
  }
  return `${key.slice(0, 6)}***${key.slice(-4)}`;
}

/**
 * 调用大模型
 * @param {object} provider 提供商 {id,label,model,baseUrl,apiKey}
 * @param {Array<{role:string,content:string}>} messages 完整消息数组
 * @param {{temperature?:number,maxTokens?:number,timeout?:number,tag?:string}} options
 * @returns {Promise<{reply:string,usage:object|null,model:string,raw:object}>}
 */
async function zhaoChatCompletion(provider, messages, options = {}) {
  if (!provider || !provider.apiKey) {
    throw new Error('未配置大模型密钥');
  }
  const temperature = options.temperature === undefined ? 0.7 : options.temperature;
  const maxTokens = options.maxTokens || 600;
  const timeout = options.timeout || 25000;
  const tag = options.tag || '对话';

  const requestBody = {
    model: provider.model,
    temperature,
    max_tokens: maxTokens,
    messages
  };

  console.log(`\n[AI 发送] 场景=${tag} 模型=${provider.model} 密钥=${zhaoMaskKey(provider.apiKey)}`);
  console.log('[AI 发送] 请求体：', JSON.stringify(requestBody, null, 2));

  const startedAt = Date.now();
  let lastError = null;

  // 网络抖动时重试 1 次（HTTP 业务错误不重试）
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(`${provider.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${provider.apiKey}`
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      const text = await response.text();
      if (!response.ok) {
        console.error(`[AI 接收] 调用失败 HTTP ${response.status}：`, text.slice(0, 800));
        const httpError = new Error(`大模型接口返回 ${response.status}`);
        httpError.status = response.status;
        throw httpError;
      }

      let data = null;
      try {
        data = JSON.parse(text);
      } catch (error) {
        console.error('[AI 接收] 返回内容不是合法 JSON：', text.slice(0, 800));
        throw new Error('大模型返回内容解析失败');
      }

      const reply = data?.choices?.[0]?.message?.content;
      console.log(`[AI 接收] 模型=${data?.model || provider.model} 耗时=${Date.now() - startedAt}ms`);
      console.log('[AI 接收] 响应体：', JSON.stringify({
        id: data?.id,
        model: data?.model,
        choices: data?.choices,
        usage: data?.usage
      }, null, 2));

      if (!reply) {
        throw new Error('大模型返回内容为空');
      }
      return { reply: String(reply).trim(), usage: data.usage || null, model: data.model || provider.model, raw: data };
    } catch (error) {
      lastError = error;
      const isNetwork = error.name === 'TypeError' || /fetch failed/i.test(error.message);
      // 限流（429）与服务端错误（5xx）间隔后可重试一次
      const isBusy = error.status === 429 || (error.status >= 500 && error.status < 600);
      if ((!isNetwork && !isBusy) || attempt === 2) {
        throw error;
      }
      // 退避：限流更久一些，并加随机抖动，避免同一时刻的并发请求再次撞上限流
      const wait = isBusy ? 700 + Math.random() * 500 : 300;
      console.warn(`[AI 重试] 第 ${attempt} 次调用异常（${error.message}），${Math.round(wait)}ms 后重试…`);
      await new Promise((zhaoResolve) => setTimeout(zhaoResolve, wait));
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('大模型调用失败');
}

module.exports = { zhaoChatCompletion, zhaoMaskKey };
