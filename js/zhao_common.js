/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_common.js（全站公共脚本）
 * 创建时间：2026-12-10
 * 说明：豆瓣 PC 端模仿项目公共脚本。包含：
 *       1. zhaoRequest() 统一请求封装（自动携带 token、统一处理 401）
 *       2. API_BASE 配置与静态演示模式回退
 *       3. 登录态工具（zhaoGetToken / zhaoGetUser / zhaoLogout）
 *       4. 页头导航与页脚渲染、返回顶部（滚动监听）
 *       阶段 2 起填充完整内容。
 */
