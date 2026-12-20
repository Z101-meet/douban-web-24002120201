# agents.md — 项目规则（AI 编程工具与开发者共同遵守）

> 项目：豆瓣 PC 端模仿与制作（《高级网页设计I》三级项目）
> 作者：赵国庆　学号：24002120201　班级：计算机24001
> 制定时间：2026-12-10

## 1. 命名约定（评分项 3 硬性要求）

所有命名以本人姓氏拼音 **zhao** 开头，全英文小写，禁止中文命名。

| 对象 | 规则 | 示例 |
|------|------|------|
| CSS 类名 / id | `zhao_` 前缀 + 小写下划线 | `zhao_main`、`zhao_nav`、`zhao_footer` |
| CSS 文件 | 姓名全拼 | `zhaoguoqing.css` |
| JS 变量 / 函数 | `zhao` 前缀 + 小驼峰 | `zhaoRequest()`、`zhaoGetToken()` |
| JS 常量 | `ZHAO_` 前缀 + 大写下划线 | `ZHAO_API_BASE` |
| JS 文件 | `zhao_` 前缀 + 页面语义 | `zhao_index.js`、`zhao_login.js` |
| 数据库表名 | `zhao_` 前缀 + 小写下划线 | `zhao_movies`、`zhao_users` |
| 数据库字段 | 小写下划线 | `movie_id`、`created_at` |
| 后端 JS 文件 | 小写中划线 | `movie-routes.js` |
| HTML 文件 | 全小写英文，首页必须为 index | `index.html`、`movie-detail.html` |
| 图片资源 | 用途前缀 + 编号 | `poster-mv-01.jpg`、`cover-bk-03.jpg` |
| 目录 | 全小写英文 | `css`、`js`、`images`、`data`、`admin`、`backend` |

## 2. 目录约定

```
├── index.html            电影频道首页（一级页面）
├── home.html             豆瓣主站首页（顶部「豆瓣」入口）
├── movie.html            电影列表页（二级）
├── movie-detail.html     电影详情页（三级，URL 传参）
├── book.html             图书列表页（二级）
├── book-detail.html      图书详情页（三级，URL 传参）
├── login.html            登录页
├── register.html         注册页
├── profile.html          个人中心
├── search.html           搜索结果页
├── music.html            音乐频道（影视原声）
├── city.html             同城频道（线下活动）
├── group.html            小组频道（讨论组）
├── ai.html               AI 助手与知识库（对话 + RAG）
├── about.html            关于页
├── admin/                后台管理（仪表盘 + 3 实体管理）
├── css/                  样式（zhaoguoqing.css 全局 + admin.css）
├── js/                   脚本（zhao_common.js 公共 + 各页面脚本）
├── images/               本地图片素材（海报、封面、头像、banner）
├── data/                 静态演示模式 JSON（Netlify 回退数据）
├── backend/              路径 A 后端（Express + SQLite）
│   ├── server.js         入口
│   ├── config.js         .env 读取与多模型配置
│   ├── db/               建库脚本、知识库存取与 .db 文件（.db 不入库）
│   ├── kb-source/        8 个预置知识库源文件（txt / md）
│   ├── services/         业务层（知识库检索、上下文组装、本地回答）
│   ├── middleware/       鉴权（含管理员校验）、访问日志、限流
│   ├── utils/            统一响应、token、密码、验证码、大模型调用与缓存、文件解析
│   ├── test-api.js       26+ 条断言的接口冒烟测试脚本
│   └── routes/           路由模块（8 个）
├── agents.md             本文件
├── README.md             项目说明
├── 24002120201-赵国庆-prompt.md     提示词记录（≥10 条）
├── 24002120201-赵国庆-interface.md  接口文档
├── 24002120201-赵国庆-database.md   数据库文档
└── 24002120201-赵国庆.sql           数据库导出（建表 + 测试数据）
```

前后端分离：前端根目录只负责结构与样式，数据全部由 `backend` 提供接口；`data/` 目录仅用于静态托管平台（Netlify）的演示回退，不是主数据源。

## 3. 代码风格

- 缩进 2 空格；字符串用单引号；语句结尾加分号
- 原生 ES6+：`const/let`、箭头函数、模板字符串、解构、`async/await`
- **禁止**：Vue / React / jQuery / Bootstrap / 任何 UI 组件库与 CSS 框架 / 任何 CDN 外链
- **允许**：本地引入的 ECharts、Swiper、animate.css
- 图标方案：自定义 SVG sprite（`<symbol>` + `<use>`），全本地
- 每个源码文件头部必须包含注释：

```js
/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：xxx.js
 * 创建时间：2026-12-10  最后修改：YYYY-MM-DD
 * 说明：该文件的职责一句话
 */
```

- 接口统一响应格式：`{ "code": 0, "message": "ok", "data": ... }`；未登录访问受保护接口返回 `code: 401`
- 前端所有请求统一走 `js/zhao_common.js` 的 `zhaoRequest()` 封装，自动携带 token 并统一处理 401 跳转
- 列表接口统一支持 `page` / `size` 分页参数，返回 `{ total, list }`
- Git 提交信息遵循 Conventional Commits：`feat:` / `fix:` / `docs:` / `chore:` 前缀，禁止一次性 push

## 4. AI 使用约定

- 每次向 AI 提问后，将提示词全文与产出追加到 `24002120201-赵国庆-prompt.md`（时间、模型、提示词、产出与修改）
- AI 生成的代码必须经过人工运行验证后才能提交
- 大模型 API 密钥只放在 `backend/.env`，该文件不提交、不进压缩包

## 5. 记录文件、响应格式与页面入口

- **追加写入**：`24002120201-赵国庆-prompt.md`、`24002120201-赵国庆-interface.md`、`24002120201-赵国庆-database.md` 一律追加，禁止覆盖已有内容
  - 提示词记录格式：`时间 | 提示词全文 | 大模型名称 | 产出与修改`
  - 接口文档格式：`接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间`
  - 数据库文档格式：按执行顺序记录建表与 `INSERT` 语句，保证仅凭该文档即可在新机器上重建数据库（另附 `24002120201-赵国庆.sql` 一键导入）
- **统一响应格式**：`{ "code": 0, "message": "提示信息", "data": {...} }`，`code = 0` 成功，非 0 失败；`code = 401` 表示未登录或登录失效
- **控制台输出**：服务器返回的数据与错误信息统一在 `js/zhao_common.js` 的 `zhaoRequest()` 中打印（`console.log` / `console.error`），页面脚本只做业务提示
- **页面入口**：新建 HTML 页面后，需在 `index.html` 对应的导航或栏目区追加超链接入口；文件名含 `detail` 的详情页除外（由列表页链接进入）
- **文件头注释**：除姓名、学号、创建时间、说明外，增加一行 `大模型：` 记录当次协作使用的大模型名称

### 5.1 后端分层（RESTful + 类 MVC）

| 目录 / 文件 | 对应职责 | 说明 |
|-------------|----------|------|
| `backend/routes/*-routes.js` | Controller + 路由 | 只做参数校验、调用数据层、返回统一响应；一个实体一个路由文件 |
| `backend/db/schema.js` | Model（表结构） | 建表 SQL 定义，初始化与导出 SQL 共用同一份定义 |
| `backend/db/database.js` / `init-db.js` / `seed-data.js` | 数据访问与测试数据 | 连接、初始化、种子数据分离 |
| `backend/middleware/auth.js` | 拦截层 | 校验 `Authorization: Bearer <token>`，未登录返回 `code: 401` |
| `backend/utils/` | 公共能力 | `response.js` 统一响应、`password.js` 密码哈希、`token.js` 签发校验、`captcha.js` 图形验证码 |

- 所有接口统一以 `/api/` 为前缀；`express.static` 托管项目根目录的前端页面，实现前后端同源访问
- **跨域**：`server.js` 统一输出 `Access-Control-Allow-Origin: *` 等响应头，`OPTIONS` 预检返回 204，支持任意来源调用接口
- **依赖**：后端只有 `express` 一个第三方依赖（其余用 Node 内置模块），`npm i` 安装即可；前端不使用任何第三方库与 CDN
- **测试数据**：每张表均满足「至少 8 条有业务意义的数据」——电影 24、图书 18、用户 12、短评 453、收藏 8、观看标记 12、短评有用记录 4789（由 `db/seed-useful.js` 按 `useful_count` 生成并回写计数，两表一致）、知识库预置 8 个文件（演示环境共 11 个文件 / 32 个片段）

## 6. 与课程通用模板的差异说明（有意保留）

课程提供的通用 AGENTS 模板面向 MySQL + `frontend/` 目录的项目，本项目在以下 6 处与模板不同，均为有意选择，不影响评分项达标：

| 模板要求 | 本项目实现 | 原因 |
|----------|-----------|------|
| 前端放在 `frontend/` 目录 | 前端页面位于根目录，样式/脚本/图片/数据分目录（`css`/`js`/`images`/`data`） | 评分项 2 只要求「前后端分离、资源分类存放」；根目录布局与豆瓣类静态站一致，且已通过 Netlify 发布与 1440/390 双档验收，改目录会打断 19 个页面路径与部署产物 |
| 端口固定 8201 | 固定 3000（可用环境变量 `PORT` 覆盖） | 与前端 `zhaoRequest()` 的同源相对路径 `/api` 配套，改端口需同步改文档与启动脚本，无功能收益 |
| MySQL（root/123456） | SQLite 文件数据库（`backend/data/`，已 gitignore） | 课程路径 A 允许「真实数据库」；SQLite 零安装即可复现，且导出的 `24002120201-赵国庆.sql` 满足评分项 15「数据库可按文档重建」 |
| 表名/类名以 `Zhaogq_` 开头 | 统一以 `zhao_` 开头 | 评分项 3 只要求「以本人姓/名拼音开头」，`zhao` 已满足且全站一致（600+ 处），改名收益低于风险 |
| 响应字段 `msg` | 响应字段 `message` | 与模板语义等价，全站 31 个接口与前端封装已统一，改字段会连带影响文档与测试 |
| `fonts/` 存放 iconfont | 未使用字体图标，改用本地 SVG sprite（`<symbol>` + `<use>`） | 评分项 6 要求「自定义图标不少于 3 处、全部本地」，SVG 方案同样满足且体积更小、支持多色 |
| 记录文件为 `Zhaogq_*.md`，接口/数据库文档放 `backend/` | 放根目录，命名 `24002120201-赵国庆-prompt.md` / `-interface.md` / `-database.md` / `.sql` | 课程附录 B 明确要求提交文件名必须是「学号-姓名-prompt.md / -interface.md / -database.md / 学号-姓名.sql」，文件名规范优先于存放位置 |
| 依赖优先 `cnpm i`，失败再 `npm i` | 只用 `npm i` | 后端仅 `express` 一个依赖，无需淘宝镜像；cnpm 在本机未安装 |

数据库凭据、`ZHAO_TOKEN_SECRET`、`ZHAO_LLM_API_KEY` 等敏感项一律只写在 `backend/.env`（已加入 `.gitignore`），代码与本文件均不出现真实密钥。

