# 豆瓣 PC 端模仿与制作

《高级网页设计I》三级项目 · 大连东软信息学院

| 项目 | 内容 |
|------|------|
| 学号 | 24002120201 |
| 姓名 | 赵国庆 |
| 班级 | 计算机24001 |
| 选题来源 | 给定题目：豆瓣（与本人四级项目选题一致） |
| 所选端 | PC 端 |
| 后端路径 | 路径 A：真实后端（Express + SQLite 真实数据库） |

## 一、项目概况

本项目以豆瓣 PC 端为模仿对象，从零开始用原生前端技术实现一个影视/图书评分社区网站。前台包含首页、电影列表/详情、图书列表/详情、搜索、登录注册、个人中心等 10 个页面；后台包含仪表盘（ECharts 图表由真实统计接口驱动）与电影、图书、用户 3 个实体的增删改查管理（含搜索、分页、鉴权拦截）。接入大模型实现 AI 智能客服问答功能。

## 二、技术架构

- **前端**：原生 HTML5 / CSS3（Flex + Grid 布局）/ JavaScript ES6+，无任何框架、无任何 CDN 资源
- **后端**：Node.js + Express，SQLite 真实数据库，接口风格接近 RESTful，统一响应格式 `{code, message, data}`
- **图表**：ECharts 5.5.1（本地文件 `lib/echarts.min.js` 引入，不走 CDN），数据来自后台统计接口
- **图标**：自定义 SVG sprite 图标方案（全本地，≥3 处）
- **动效**：CSS transition/animation + Canvas 粒子动画（≥3 处，覆盖 ≥2 种技术）
- **LLM**：AI 智能客服（全站右下角悬浮入口，支持快捷问题与多轮对话），服务端调用大模型 API，密钥存放于 `backend/.env`（不提交）；未配置密钥或调用失败时自动降级为本地知识库回复
- **鉴权**：登录返回 token 存 localStorage，管理接口统一校验，未登录返回 401

## 三、页面清单

前台（10 页，首页为 index）：

| # | 文件 | 名称 | 层级 | 状态 |
|---|------|------|------|------|
| 1 | index.html | 首页 | 一级 | 已完成（阶段2） |
| 2 | movie.html | 电影列表页 | 二级 | 已完成（阶段3） |
| 3 | movie-detail.html | 电影详情页 | 三级（URL 传参） | 已完成（阶段3） |
| 4 | book.html | 图书列表页 | 二级 | 已完成（阶段3） |
| 5 | book-detail.html | 图书详情页 | 三级（URL 传参） | 已完成（阶段3） |
| 6 | search.html | 搜索结果页 | 自选 | 已完成（阶段4） |
| 7 | login.html | 登录页 | 必选 | 已完成（阶段4） |
| 8 | register.html | 注册页 | 必选 | 已完成（阶段4） |
| 9 | profile.html | 个人中心（我的） | 必选 | 已完成（阶段4） |
| 10 | about.html | 关于页 | 自选 | 已完成（阶段6） |

后台（admin/，单独计算）：

| # | 文件 | 名称 | 状态 |
|---|------|------|------|
| 1 | admin/dashboard.html | 数据仪表盘（5 张统计卡 + 近 7 天新增 / 类型分布 / 评分区间 3 个图表） | 已完成（阶段5） |
| 2 | admin/movie-manage.html | 电影管理（列表 + 关键字搜索 + 分页 + 新增 / 编辑 / 删除） | 已完成（阶段5） |
| 3 | admin/book-manage.html | 图书管理（列表 + 关键字搜索 + 分页 + 新增 / 编辑 / 删除） | 已完成（阶段5） |
| 4 | admin/user-manage.html | 用户管理（列表 + 关键字搜索 + 分页 + 新增 / 编辑 / 删除，含角色与状态） | 已完成（阶段5） |

- 后台页面未登录时自动跳转 `login.html` 并携带回跳地址，非管理员账号会被提示并返回前台
- 后台接口 `/api/admin/*` 全部经过登录校验，未携带 token 返回 HTTP 401
- 图表使用本地 `lib/echarts.min.js` 渲染，窗口尺寸变化时自动 resize

## 四、本地运行步骤

1. 环境要求：Node.js ≥ 18（使用内置 `node:sqlite`，无需编译数据库依赖）
2. 安装后端依赖：`cd backend && npm install`
3. 配置环境变量：复制 `backend/.env.example` 为 `backend/.env`（大模型密钥选填）
4. 启动服务：`node server.js`（首次启动自动建库并写入测试数据）
5. 浏览器访问：`http://localhost:3000`（后台入口 `/admin/dashboard.html`）
6. 接口测试：可用 Apifox / Postman，接口文档见 `24002120201-赵国庆-interface.md`

**测试账号**

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 管理员（可进后台） |
| zhaomovie | a123456 | 普通用户 |
| zhaobook | a123456 | 普通用户 |
| zhaofilm | a123456 | 普通用户 |

**数据库**

- SQLite 文件：`backend/data/zhao_douban.db`（不纳入 Git）
- 重建方式：执行根目录 `24002120201-赵国庆.sql`，或运行 `cd backend && node db/init-db.js`

> 纯静态托管环境（如 Netlify）下，前端自动回退读取 `data/` 目录 JSON 演示数据，页面功能可预览；完整功能（登录、后台管理、AI 客服）请以本地 Node 运行为准。

## 五、发布地址

- Gitee：https://gitee.com/zhaoguoqing0201/douban-web-24002120201
- GitHub：https://github.com/Z101-meet/douban-web-24002120201
- Netlify：https://glittery-arithmetic-7d2a49.netlify.app/ （纯静态演示，列表与详情读取 `data/*.json` 回退数据）

## 六、Git 提交说明

按功能分阶段提交（feat / fix / docs 前缀），体现真实开发过程，提交历史见仓库。

## 七、项目规则

命名、目录与代码风格约定见根目录 [agents.md](agents.md)。
