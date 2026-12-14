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

本项目以豆瓣 PC 端为模仿对象，从零开始用原生前端技术实现一个影视/图书评分社区网站。前台包含首页、电影列表/详情、图书列表/详情、音乐、同城、小组、搜索、登录注册、个人中心、AI 助手等 14 个页面；后台包含仪表盘（ECharts 图表由真实统计接口驱动）与电影、图书、用户 3 个实体的增删改查管理（含搜索、分页、鉴权拦截）。接入大模型实现 AI 智能客服问答，并额外完成基于本地文件上传、解析、检索的 AI 知识库（RAG）问答与知识库管理。

### 1.1 与豆瓣的对应关系（还原路径）

先按豆瓣 PC 端的实际页面结构与视觉规范拆解版式，再用原生 HTML/CSS 逐块还原，最后接入真实接口填充数据：

| 豆瓣原功能 | 本项目实现 | 位置 |
|------------|------------|------|
| 顶部频道导航（读书 / 电影 / 音乐 / 同城 / 小组）+ 全站搜索框 | 绿色页头 + 7 个频道 + 页面高亮 + 搜索表单 | `js/zhao_common.js` 渲染 |
| 豆瓣音乐频道的影视原声板块 | 用电影数据生成 24 张原声专辑，方形封面 + 评分排序切换 | `music.html`、`js/zhao_channel.js` |
| 豆瓣同城频道的活动列表 | 日期块 + 活动卡片 + 城市筛选胶囊 | `city.html` |
| 豆瓣小组频道的讨论组列表 | 双列小组卡片 + 成员数 + 最新话题 | `group.html` |
| 电影 / 图书列表的评分卡片与筛选排序 | 网格卡片 + 分类筛选 + 最新/评分/热度排序 + 分页 | `movie.html`、`book.html` |
| 条目详情页评分区与「5 星→1 星」占比条 | 均分 + 星级 + **评分分布直方图**（真实短评聚合） | `movie-detail.html`、`book-detail.html` |
| 「想看 / 在看 / 看过」（图书为想读 / 在读 / 读过） | 三态标记按钮，登录后写入数据库，可再次点击取消 | `/api/mark/*` |
| 短评的星级、发表时间与「有用」 | 短评列表含星级、日期、有用数，点击「有用」+1 并置灰 | `/api/review/stats`、`/api/review/useful` |
| 电影详情页的剧照图集与预告片入口 | 每部电影 6 张本地 SVG 剧照，点击开灯箱（← → 切换、Esc 关闭），另有预告片占位弹窗 | `images/still/`、`js/zhao_detail.js` |
| 首页中间的友邻广播时间流 | 短评 / 想看 / 在看 / 看过 / 收藏三类行为合并成一条时间流，双列卡片 + 「换一批」翻页 | `/api/feed/list`、`index.html` |
| 个人中心（我的收藏 / 我的短评） | 侧栏视图切换 + 分页列表 + 资料修改 | `profile.html` |
| 登录注册与图形验证码 | 验证码 + scrypt 密码加密 + token 鉴权 | `login.html`、`register.html` |
| 豆瓣没有的扩展：AI 知识库问答 | 上传 docx / pptx / txt / md → 服务端解析切块入库 → 关键词检索 Top3 → 大模型组织回答并列出引用片段 | `ai.html`、`/api/kb/*` |

### 1.2 特色与创新（超出模仿要求的部分）

1. **AI 智能客服 + 知识库问答（RAG）**：全站右下角悬浮入口与独立 `ai.html` 页面；服务端调用大模型（OpenAI 兼容接口）并携带站点上下文，支持多模型切换；知识库可上传 docx / pptx / txt / md，服务端用 Node 内置 `zlib` 手写 ZIP 解析取出正文，切块入库后按关键词打分检索 Top3 片段再交给大模型回答，页面展示引用来源；未配置密钥或调用失败时自动降级为站内检索问答。
2. **后台数据可视化**：仪表盘统计卡与 3 个 ECharts 图表全部由 `/api/admin/stat/overview` 的真实 SQL 聚合结果驱动，非静态写死。
3. **双模式部署**：同一套前端既能在本地 Node + SQLite 全功能运行，也能在纯静态托管（Netlify）下自动回退读取 `data/*.json` 演示数据，页面不白屏。
4. **全本地资源**：封面、头像、图标 sprite、图表库全部本地化，无任何 CDN 外链，离线可完整浏览。
5. **响应式**：在满足 PC 端要求的基础上补齐 1440 / 980 / 720 / 480 四档断点，窄屏无横向溢出。
6. **真实关系型数据**：9 张表（用户、电影、图书、短评、评论有用、观看标记、收藏、知识库文件、知识库片段）+ 唯一索引去重，453 条短评保证评分分布、分页、统计图表都有真实数据可看，知识库另有 2 个预置文件共 14 个检索片段。

## 二、技术架构

- **前端**：原生 HTML5 / CSS3（Flex + Grid 布局）/ JavaScript ES6+，无任何框架、无任何 CDN 资源
- **后端**：Node.js + Express，SQLite 真实数据库，接口风格接近 RESTful，统一响应格式 `{code, message, data}`
- **图表**：ECharts 5.5.1（本地文件 `lib/echarts.min.js` 引入，不走 CDN），数据来自后台统计接口
- **图标**：自定义 SVG sprite 图标方案（全本地，≥3 处）
- **动效**：CSS transition/animation + Canvas 粒子动画（≥3 处，覆盖 ≥2 种技术）
- **LLM**：OpenAI 兼容协议，可配置多个模型（默认七牛云 `qiniu/conatus-free`，可切换 `deepseek/deepseek-v4-flash`）；密钥只存于 `backend/.env`，服务端代理调用并在控制台打印发送 / 接收数据（密钥掩码）；未配置密钥或调用失败时自动降级为站内检索问答
- **RAG**：知识库文件（docx / pptx / txt / md）→ 服务端解析 → 切块入库（`zhao_kb_files` / `zhao_kb_chunks`）→ 关键词打分检索 Top3 → 大模型组织回答并返回引用片段
- **鉴权**：登录返回 token 存 localStorage，管理接口统一校验，未登录返回 401

### 2.1 JavaScript 效果清单（共 13 个，覆盖 9 类，要求 ≥6 个 / ≥3 类）

| # | 效果 | 覆盖类型 | 所在页面与文件 | 用途 | 触发方式 |
|---|------|----------|----------------|------|----------|
| 1 | 首屏轮播 | 轮播图 | `index.html` / `js/zhao_index.js` 一 | 展示 5 张推荐横幅 | 加载后每 5.5s 自动切换；点箭头 / 圆点手动切换；鼠标移入暂停计时 |
| 2 | 选项卡切换 | tab 选项卡 | 首页电影、图书、口碑区；音乐页排序 | 切换数据源与排序规则 | 点击 `.zhao_tab` 按钮 |
| 3 | 滚动监听 | 滚动监听 | 全站页头/返回顶部 `js/zhao_common.js` 八 | 页头滚动加阴影、返回顶部按钮显隐、卡片进入视口淡入 | `scroll` 事件（`scrollY > 320` 显示按钮）+ `IntersectionObserver`（threshold 0.12） |
| 4 | 登录态持久化 | 本地存储 | `js/zhao_common.js` 一 | 刷新页面后仍保持登录与收藏状态 | 登录/退出时写 `localStorage`，页面加载读取 |
| 5 | 表单校验 | 表单校验 | 登录、注册、写短评、后台弹窗 | 用户名规则、密码强度、两次密码一致、验证码、短评 ≥5 字 | 提交时校验 + 输入实时提示 |
| 6 | 关键词搜索与筛选 | 搜索过滤 | `search.html`、电影分类、同城城市胶囊、后台关键字 | 模糊搜索与条件筛选 | 输入框回车 / 点搜索按钮 / 点击筛选标签 |
| 7 | 剧照灯箱 | 弹层交互 | `movie-detail.html` / `js/zhao_detail.js` | 查看大图并连续浏览 | 点击剧照；← → 切换；Esc 或点遮罩关闭 |
| 8 | 分页组件 | 分页 | 列表页、短评、后台管理 | 大数据量分页浏览 | 点击页码 / 上一页 / 下一页 |
| 9 | 星级评分选择 | 交互组件 | 详情页写短评表单 | 选择 1–5 星 | 点击星星，实时高亮 |
| 10 | 数字滚动 | 数值动画 | 首页数据统计 | 统计数字从 0 增长到真实值 | 进入视口触发（`requestAnimationFrame`，1200ms，easeOutCubic） |
| 11 | AI 客服对话 | 异步交互 | 全站右下角 / `js/zhao_common.js` 九 | 多轮问答、快捷问题 | 点击悬浮按钮打开，回车发送 |
| 12 | 知识库文件上传与解析 | 文件读取 / 异步 | `ai.html` / `js/zhao_ai.js` | 选择或拖拽文件读成 Base64 提交，服务端解析入库 | 点击上传区或拖拽文件到面板 |
| 13 | 知识库检索问答与模型切换 | 异步交互 / 下拉切换 | `ai.html`、`js/zhao_ai.js` | 检索片段 + 大模型回答，展示引用来源；切换模型即时生效 | 切到「知识库问答」发送问题 / 选择模型下拉框 |

### 2.2 动画设计清单（共 6 处，覆盖 canvas / transition / animation 三种技术，要求 ≥3 处 / ≥2 种）

| # | 动画 | 技术 | 触发条件 | 时长 | 缓动 / 播放 |
|---|------|------|----------|------|-------------|
| 1 | 首页 Canvas 粒子背景（36–80 粒子 + 邻近连线） | canvas 2D + `requestAnimationFrame` | 首页加载自动开始；窗口 resize 重建；`prefers-reduced-motion` 时停用 | 持续循环，速度 0.32px/帧 | 线性 |
| 2 | 卡片进入视口淡入上移 | CSS `@keyframes zhaoFadeUp` | 卡片进入视口 12% 时触发一次 | 0.6s | `cubic-bezier(0.22, 0.61, 0.36, 1)`，相邻卡片 `transition-delay` 错峰 40ms |
| 3 | 悬停过渡（卡片浮起、按钮变色、封面放大） | CSS transition | 鼠标 hover / 键盘 focus | 0.28s | `cubic-bezier(0.22, 0.61, 0.36, 1)` |
| 4 | 骨架屏微光扫过 | CSS `@keyframes zhaoShimmer` | 数据加载中的骨架占位 | 1.4s | 无限循环 |
| 5 | 广播卡片 / 客服气泡淡入 | CSS `zhaoFeedIn` / `zhaoChatIn` | 卡片渲染完成 / 打开客服窗口 | 0.36s / 0.32s | `ease` |
| 6 | 装饰图标浮动与呼吸 | CSS `zhaoFloat` / `zhaoPulse` | 常驻播放 | 6s / 2.4s | `ease-in-out` / 无限循环 |

### 2.3 扩展技术与效果（评分项 18 素材）

| 扩展点 | 说明 | 难度 |
|--------|------|------|
| ECharts 真实数据仪表盘 | 5 张统计卡 + 3 个图表全部由后台统计接口聚合返回，窗口变化自动 resize | 中 |
| Canvas 粒子背景 | 手写 2D 粒子系统，含 DPR 适配、边界反弹、邻近连线、减少动效偏好判断 | 较高 |
| LLM 智能客服 | 服务端代理调用大模型（密钥走 `.env`），带多轮上下文、快捷问题，调用失败降级本地知识库 | 较高 |
| 图形验证码 | 后端生成 SVG 验证码（随机旋转、干扰线），120 秒有效、校验后立即失效 | 中 |
| 密码加盐哈希 | Node `crypto.scrypt` 加盐哈希，数据库不存明文（`scrypt$盐$哈希`） | 中 |
| 双模式部署回退 | 无后端环境（Netlify）自动改用 `data/*.json` 拼数据，同一套前端代码两种部署形态 | 较高 |
| 程序化生成剧照素材 | 脚本读取 24 张海报主色，生成 6 种构图的 144 张 16:9 剧照 SVG | 中 |
| 三表 UNION 时间流 | `zhao_reviews`、`zhao_marks`、`zhao_favorites` 用 `UNION ALL` 合成统一广播流并分页 | 中 |
| 响应式双档验收 | 1440 宽屏与 390 窄屏逐页校验，网格用 `minmax(0,1fr)` 消除溢出 | 中 |
| 手写 docx / pptx 解析 | 不引入第三方库，用 Node 内置 `zlib` 解析 ZIP 中央目录并 `inflateRawSync` 解压，抽取 `document.xml` / `slideN.xml` 文本 | 较高 |
| 关键词检索（RAG） | 问题拆成中文二元组 + 英文整词，全量片段打分排序取 Top3，整句命中额外加权 | 中 |
| 多模型路由 | `.env` 按 `ZHAO_LLM_PROVIDER_N_*` 配置多个 OpenAI 兼容模型，接口只下发 id 与名称，前端下拉切换 | 中 |

### 2.4 AI 知识库（RAG）与模型配置

`ai.html` 左侧是对话区（智能对话 / 知识库问答两种模式、模型下拉、快捷提问、Enter 发送），右侧是知识库面板（上传、文件列表、删除、片段统计）。完整链路：

1. 前端 `FileReader` 把文件读成 Base64，`POST /api/kb/upload` 提交；
2. 服务端判断扩展名：docx 读 `word/document.xml`、pptx 逐页读 `ppt/slides/slideN.xml`（手写 ZIP + `zlib.inflateRawSync`），txt / md 直接 UTF-8 解码；旧版 `.doc` / `.ppt` 为 OLE 复合文档，按 UTF-16LE 可读字符连续段启发式提取正文并剔除 OLE 目录噪声，提取质量不足时提示另存为 docx / pptx；`.pdf` 提示先转 txt 或 docx；
3. 正文按段落切块（约 260 字，块间 40 字重叠）写入 `zhao_kb_chunks`，文件信息写入 `zhao_kb_files`；
4. `POST /api/kb/ask` 的检索在 `backend/services/kb-service.js`：问题拆成「中文二元组 + 英文整词」→ 片段命中计分 + 文件名命中加权（最多 +9）→ 最低 2 分阈值 → 同一文件最多 2 段 → 取 Top3 拼上下文调用大模型；页面在回答下方列出引用片段与匹配度；
5. 单轮提问的大模型回答缓存 10 分钟（键含知识库版本，增删文件自动失效），缓存命中时前端标注「命中缓存」；大模型遇网络异常 / 429 / 5xx 自动退避重试一次；
6. 服务端控制台打印 `[AI 发送]`（请求体，密钥掩码）与 `[AI 接收]`（响应体、耗时），浏览器控制台打印前端收发的完整 JSON。

**模型配置**（密钥只写 `backend/.env`，该文件已加入 `.gitignore`，任何文档与代码中都不出现明文密钥）：

```ini
# 第 1 个模型（默认）
ZHAO_LLM_BASE_URL=https://openai.qiniu.com/v1
ZHAO_LLM_MODEL=qiniu/conatus-free
ZHAO_LLM_API_KEY=sk-你的密钥

# 第 2 个及以后的模型（可选，共用 BaseURL 时只写 MODEL 与 API_KEY）
ZHAO_LLM_PROVIDER_2_LABEL=DeepSeek-V4-Flash
ZHAO_LLM_PROVIDER_2_MODEL=deepseek/deepseek-v4-flash
ZHAO_LLM_PROVIDER_2_API_KEY=sk-你的密钥
```

> BaseURL 以各平台控制台为准：七牛云 `https://openai.qiniu.com/v1`、DeepSeek 官方 `https://api.deepseek.com/v1`、阿里云百炼 `https://dashscope.aliyuncs.com/compatible-mode/v1`。更换平台时同时修改 `ZHAO_LLM_MODEL` 为平台实际可用的模型 ID。不填写任何密钥也能运行：AI 两个入口都会降级为站内检索问答。

## 三、页面清单

前台（14 页，首页为 index）：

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
| 11 | music.html | 音乐频道（影视原声） | 二级 | 已完成（阶段9） |
| 12 | city.html | 同城频道（线下活动） | 二级 | 已完成（阶段9） |
| 13 | group.html | 小组频道（讨论组） | 二级 | 已完成（阶段9） |
| 14 | ai.html | AI 助手与知识库（多轮对话 / 模型切换 / RAG 上传与问答） | 扩展 | 已完成（阶段10） |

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

**最快方式（推荐）**：双击根目录 [start-server.bat](start-server.bat)，脚本会自动安装依赖、启动服务并打开 http://localhost:3000/index.html（关闭窗口即停止服务）。

手动方式：

1. 环境要求：Node.js ≥ 24（本项目在 v24.18.0 上验证通过，使用内置 `node:sqlite`，无需编译数据库依赖）
2. 安装后端依赖：`cd backend && npm install`（后端仅 `express` 一个第三方依赖）
3. 配置环境变量：复制 `backend/.env.example` 为 `backend/.env`（大模型密钥选填）
4. 启动服务：`node server.js`（首次启动自动建库并写入测试数据）
5. 浏览器访问：`http://localhost:3000`（后台入口 `/admin/dashboard.html`）
6. 接口回归：服务启动后执行 `node backend/test-api.js`（26 条断言，覆盖数据接口、验证码登录、401、知识库上传解析与问答、404、限流 429；退出码 0 表示全部通过），也可按接口文档用 Apifox / Postman 手工调试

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

**健壮性**

- 访问日志：所有 `/api` 请求在服务端控制台打印 `[api] 方法 路径 → 状态码 耗时 IP`，与前端控制台的 `[AI 发送]` / `[AI 接收]` 一一对应
- 限流：登录 / 注册 10 次/分、知识库上传 10 次/分、AI 问答 20 次/分、其他写操作 60 次/分（按 IP 计数），超限返回 429 并带 `Retry-After`
- 权限分层：知识库上传开放便于演示；删除需 **管理员** 账号（未登录 401、普通用户 403）
- 大模型兜底：网络异常 / 429 / 5xx 退避重试一次；单轮回答缓存 10 分钟；仍失败则降级为站内检索或直接返回知识库片段，并在 `notice` 说明原因
- 404：未知接口返回 JSON `{code: 404}`，未知页面返回站内 `404.html`（含常用入口），不会暴露 Express 默认错误页

> 纯静态托管环境（如 Netlify）下，前端自动回退读取 `data/` 目录 JSON 演示数据，页面功能可预览；完整功能（登录、后台管理、AI 客服）请以本地 Node 运行为准。

## 五、发布地址

- Gitee：https://gitee.com/zhaoguoqing0201/douban-web-24002120201
- GitHub：https://github.com/Z101-meet/douban-web-24002120201
- Netlify：https://glittery-arithmetic-7d2a49.netlify.app/ （纯静态演示，列表与详情读取 `data/*.json` 回退数据）

**Netlify 配置**

仓库根目录提供 `netlify.toml`：`publish = "."`（原生前端无构建步骤，直接发布根目录）、静态资源按目录设置缓存头；后端 `backend/` 不参与静态部署，未命中 `/api/*` 时前端自动回退读取 `data/*.json`。

重新发布步骤：Netlify 站点 → Deploys → 把不含 `backend/node_modules`、`.git` 的项目目录（或打包后的 zip）拖入上传区 → 等待部署完成，即可在原地址看到最新页面。

## 六、Git 提交说明

按功能分阶段提交（feat / fix / docs 前缀），体现真实开发过程，提交历史见仓库。

## 七、项目规则

命名、目录与代码风格约定见根目录 [agents.md](agents.md)。
