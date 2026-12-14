/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/captcha.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码（评分项「图形验证码」高阶功能）。
 *       服务端生成 4 位字符验证码并渲染为 SVG 返回，验证码文本保存在内存中，
 *       带 120 秒有效期，登录时校验 captcha_id + 输入值，校验后立即失效。
 */
const crypto = require('crypto');

const ZHAO_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY3456789';
const zhaoCaptchaStore = new Map();

/** 清理过期验证码 */
function zhaoCleanCaptcha() {
  const now = Date.now();
  for (const [key, item] of zhaoCaptchaStore) {
    if (item.expireAt < now) {
      zhaoCaptchaStore.delete(key);
    }
  }
}

/** 生成验证码：返回 { captcha_id, code, svg } */
function zhaoCreateCaptcha() {
  zhaoCleanCaptcha();
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += ZHAO_CAPTCHA_CHARS[crypto.randomInt(0, ZHAO_CAPTCHA_CHARS.length)];
  }
  const captchaId = crypto.randomUUID();
  zhaoCaptchaStore.set(captchaId, { code, expireAt: Date.now() + 120 * 1000 });
  return { captchaId, code, svg: zhaoRenderCaptchaSvg(code) };
}

/** 将验证码文本渲染为带干扰的 SVG（纯本地生成，不依赖任何外部资源） */
function zhaoRenderCaptchaSvg(code) {
  const width = 108;
  const height = 38;
  const colors = ['#2f9e44', '#1c7ed6', '#d6336c', '#f08c00', '#5f3dc4'];
  let textNodes = '';
  for (let i = 0; i < code.length; i += 1) {
    const x = 16 + i * 22;
    const y = 26 + crypto.randomInt(-3, 4);
    const rotate = crypto.randomInt(-18, 19);
    const color = colors[crypto.randomInt(0, colors.length)];
    textNodes += `<text x="${x}" y="${y}" font-size="22" font-family="Arial" font-weight="bold" fill="${color}" transform="rotate(${rotate} ${x} ${y})">${code[i]}</text>`;
  }
  let lines = '';
  for (let i = 0; i < 4; i += 1) {
    lines += `<line x1="${crypto.randomInt(0, width)}" y1="${crypto.randomInt(0, height)}" x2="${crypto.randomInt(0, width)}" y2="${crypto.randomInt(0, height)}" stroke="${colors[crypto.randomInt(0, colors.length)]}" stroke-width="1" opacity="0.5"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#f1f3f5"/>${lines}${textNodes}</svg>`;
}

/** 校验验证码，比对后立即失效（无论成功失败），返回布尔值 */
function zhaoCheckCaptcha(captchaId, inputCode) {
  zhaoCleanCaptcha();
  const item = zhaoCaptchaStore.get(captchaId);
  if (!item) {
    return false;
  }
  zhaoCaptchaStore.delete(captchaId);
  if (item.expireAt < Date.now()) {
    return false;
  }
  return item.code.toUpperCase() === String(inputCode || '').toUpperCase();
}

module.exports = { zhaoCreateCaptcha, zhaoCheckCaptcha };
