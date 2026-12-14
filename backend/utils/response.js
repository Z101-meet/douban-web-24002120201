/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：utils/response.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：统一接口响应格式 { code, message, data }，全部接口必须经由本文件输出。
 */

/** 成功响应 */
function zhaoSendOk(res, data = null, message = 'ok') {
  res.json({ code: 0, message, data });
}

/** 业务失败响应（HTTP 状态码保持 200，由 code 字段表达业务结果） */
function zhaoSendFail(res, message = '操作失败', code = 1, data = null) {
  res.json({ code, message, data });
}

/** 未登录 / token 失效响应，HTTP 401 */
function zhaoSendUnauthorized(res, message = '未登录或登录已失效') {
  res.status(401).json({ code: 401, message, data: null });
}

/** 权限不足响应，HTTP 403（如普通用户执行管理员操作） */
function zhaoSendForbidden(res, message = '权限不足，仅管理员可执行该操作') {
  res.status(403).json({ code: 403, message, data: null });
}

/** 分页参数归一化，page 从 1 开始 */
function zhaoParsePage(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(query.size) || 8));
  return { page, size, offset: (page - 1) * size };
}

module.exports = { zhaoSendOk, zhaoSendFail, zhaoSendUnauthorized, zhaoSendForbidden, zhaoParsePage };
