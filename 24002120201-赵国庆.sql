-- =============================================================
-- 《高级网页设计I》三级项目 —— 豆瓣 PC 端模仿与制作
-- 姓名：赵国庆    学号：24002120201    班级：计算机24001
-- 导出时间：2026-12-14 15:36:28
-- 数据库：SQLite    说明：按本文件顺序执行即可完整重建数据库
-- 说明：本文件由 backend/db/export-sql.js 从 backend/data/zhao_douban.db 自动导出
-- =============================================================

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- ---------- 表：zhao_users ----------
DROP TABLE IF EXISTS zhao_users;
CREATE TABLE zhao_users (
  user_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT    NOT NULL UNIQUE,
  password   TEXT    NOT NULL,
  nickname   TEXT    NOT NULL,
  email      TEXT,
  phone      TEXT,
  avatar     TEXT,
  role       TEXT    NOT NULL DEFAULT 'user',
  status     INTEGER NOT NULL DEFAULT 1,
  created_at TEXT    NOT NULL
);

INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (1, 'admin', 'scrypt$3800f47ea16ce799863921a173ce64b5$cae28738bc18b47c711840290a152edd55c5b3c18e0c262ed6edaf1b26a9ae031f2c127147c8179364a089f95fe9724d8af78d46a9a142d144129cd29f270bac', '管理员·赵国庆', 'admin@douban-demo.cn', '13800000001', 'images/avatar/avatar-default.svg', 'admin', 1, '2026-11-14 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (2, 'zhaomovie', 'scrypt$94fe6d6679865e68f3e2ecfe22f956dd$8e6b696ba3b1dfeb12c818f2d5fc8c93c07f79818ac5942d87690c14dcc5fdf679d6e238af94a02a1600ca28ef00a2da23570dd8213121674b5f59c1ab391fc2', '光影捕手', 'movie@douban-demo.cn', '13800000002', 'images/avatar/avatar-02.svg', 'user', 1, '2026-12-08 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (3, 'zhaobook', 'scrypt$c6cb3205d97c59b9f30a3aa9b7cfd106$9fbb2f3b21117ba9de464b8bca67c02d2f8e910d0b471acdc725b66c23d28905653c1c060039b20852046d2aaab3472e3b0e89f5d7e6cd486a16205c3dc6de41', '深夜书虫', 'book@douban-demo.cn', '13800000003', 'images/avatar/avatar-03.svg', 'user', 1, '2026-12-10 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (4, 'zhaofilm', 'scrypt$d8a99edcbcd1560fe7a51dc4ba7cf4a8$4c67dd87f2c3878b359d38dfd3147d9c2c346106e019cb018c297c325a3c4331034ebc54c2f97d485f351cee262b9ebf6330d0e10ad78af953e0f0ac617d7cb0', '胶片爱好者', 'film@douban-demo.cn', '13800000004', 'images/avatar/avatar-04.svg', 'user', 1, '2026-12-13 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (5, 'jiangxiaoyu', 'scrypt$97217c8954652d83d7b9f7a606064e82$c46806e65dfc2ad5d9c429d70533b9fb6eb2b21aa72641b35eaa9360fc50f5c1782803ab36fcdf20fec0eec498bb62b01b658ad2b1aa3f7bbcd2969f17799ac7', '江声', 'jiangxiaoyu@douban-demo.cn', '13800000005', 'images/avatar/avatar-02.svg', 'user', 1, '2026-11-20 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (6, 'amovie', 'scrypt$57c68912687c51e792a4075f158ef8c5$ba158c9fe7cce9a2eaecbc1a352261063dfaaea369145342462e3688b2fbcf22182262e84a7867ed61b2ab5b0f163e2fd8da03df9e822205077b1a7b8e95a08b', '阿甘的巧克力', 'amovie@douban-demo.cn', '13800000006', 'images/avatar/avatar-03.svg', 'user', 1, '2026-11-21 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (7, 'lengyue', 'scrypt$9043a64f13e6887f60f1ceeeeae9efea$28898ade0286ad55ef215eef359380143ce72b17ac22efa7a8b6c5860e77dacc8b41900f0c14ca38917177aae64658747a89f50556c7aae1b9ee802f22cf3790', '冷月葬花魂', 'lengyue@douban-demo.cn', '13800000007', 'images/avatar/avatar-04.svg', 'user', 1, '2026-11-22 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (8, 'xiaowang', 'scrypt$d2235330abe078a5df42283a4025f34a$776e379dca9b16c9948296d6a171be168e865536300dcdf432e36dbe5ca698c26fc849493fc484720943dd1948e848bd6940f84eb6d7f75beba0f9fc1091c603', '王二', 'xiaowang@douban-demo.cn', '13800000008', 'images/avatar/avatar-02.svg', 'user', 1, '2026-11-23 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (9, 'yefeng', 'scrypt$0f36b3d512d3b906e09454ec4461d447$88a677df02b3bed2236e2f9cb3bf7b3dc04cf043ee84f49c1c4c5004d1530ab7506ce41f138ad0227c0035792f4d06e8e577e87bf26d5cd197eade932fd05ecc', '夜风', 'yefeng@douban-demo.cn', '13800000009', 'images/avatar/avatar-03.svg', 'user', 1, '2026-11-24 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (10, 'shudong', 'scrypt$351dbb3a8e7c46545b4cfb146c97e52d$acbcbf7476ce862cca6469c911158e801ce86c71073b697b2577254debc07f2d9f11d802e432039e20dcc6e998cb10f036ca0b75a0149c6dd3004983c0445d68', '书洞', 'shudong@douban-demo.cn', '13800000010', 'images/avatar/avatar-04.svg', 'user', 1, '2026-11-25 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (11, 'nanfeng', 'scrypt$afe1e2ab4133bf53071e9f268240e63e$9eb2e52bc6d524c52dca9b451ba29e098acaed85f59adf6c9f9af59a4c75a1adfa888bd3f3207975f73e0aed4a07e5f37d2e2d6b3f1ca3ad4647128acbe021bf', '南风', 'nanfeng@douban-demo.cn', '13800000011', 'images/avatar/avatar-02.svg', 'user', 1, '2026-11-26 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (12, 'qingqing', 'scrypt$e4d753d53ca1c89f403761d8223792eb$fd2ffde7e7c51e83c9ec239c322263d2620116ce4c5c2475ea1bc91243b6b02c45b37c297742c12213783483be227de057452e81e62872d5bd7f6341e5bed07d', '青青子衿', 'qingqing@douban-demo.cn', '13800000012', 'images/avatar/avatar-03.svg', 'user', 1, '2026-11-27 10:20:00');
-- zhao_users：共 12 条测试数据

-- ---------- 表：zhao_movies ----------
DROP TABLE IF EXISTS zhao_movies;
CREATE TABLE zhao_movies (
  movie_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  title          TEXT    NOT NULL,
  original_title TEXT,
  cover          TEXT,
  director       TEXT,
  actors         TEXT,
  year           INTEGER,
  region         TEXT,
  genres         TEXT,
  duration       INTEGER,
  rating         REAL,
  rating_count   INTEGER,
  summary        TEXT,
  created_at     TEXT    NOT NULL
);

INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (1, '肖申克的救赎', 'The Shawshank Redemption', 'images/poster/mv-01.svg', '弗兰克·德拉邦特', '蒂姆·罗宾斯 / 摩根·弗里曼 / 鲍勃·冈顿', 1994, '美国', '剧情 / 犯罪', 142, 9.7, 2876541, '一场谋杀案使银行家安迪蒙冤入狱，在肖申克监狱中他结识了瑞德，并用二十年时间凿出一条通往自由的隧道。影片以希望与体制化之间的张力，讲述了一个关于忍耐、友谊与救赎的故事。', '2026-12-12 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (2, '霸王别姬', 'Farewell My Concubine', 'images/poster/mv-02.svg', '陈凯歌', '张国荣 / 张丰毅 / 巩俐', 1993, '中国大陆', '剧情 / 爱情 / 同性', 171, 9.6, 2130987, '程蝶衣与段小楼自幼在科班学戏，一生成角也一生入戏。半个世纪的时代洪流冲刷着戏台与人生，人戏不分的痴迷最终成了最锋利的刀。', '2026-12-11 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (3, '阿甘正传', 'Forrest Gump', 'images/poster/mv-03.svg', '罗伯特·泽米吉斯', '汤姆·汉克斯 / 罗宾·怀特', 1994, '美国', '剧情 / 爱情', 142, 9.5, 2216543, '智商只有 75 的阿甘凭着单纯的信念跑过球场、战场与整个时代，无意间见证了美国数十年的历史变迁。他说：人生就像一盒巧克力。', '2026-12-10 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (4, '泰坦尼克号', 'Titanic', 'images/poster/mv-04.svg', '詹姆斯·卡梅隆', '莱昂纳多·迪卡普里奥 / 凯特·温丝莱特', 1997, '美国', '剧情 / 爱情 / 灾难', 194, 9.5, 1987654, '一艘号称永不沉没的巨轮，一段跨越阶层的爱情。冰海沉船的三个小时里，人性的高贵与卑劣同时浮出水面。', '2026-12-09 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (5, '这个杀手不太冷', 'Léon', 'images/poster/mv-05.svg', '吕克·贝松', '让·雷诺 / 娜塔莉·波特曼 / 加里·奥德曼', 1994, '法国', '剧情 / 动作 / 犯罪', 110, 9.4, 2314567, '孤独的职业杀手里昂收留了全家被杀的少女玛蒂尔达，两个人用一盆绿植和一杯牛奶互相取暖，最终以生命完成守护。', '2026-12-08 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (6, '千与千寻', '千と千尋の神隠し', 'images/poster/mv-06.svg', '宫崎骏', '柊瑠美 / 入野自由 / 夏木真理', 2001, '日本', '动画 / 奇幻 / 冒险', 125, 9.4, 2112345, '十岁的千寻误入神灵世界，父母变成猪，她只能在汤屋打工求生。名字被夺走之前，她必须记住自己是谁。', '2026-12-07 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (7, '辛德勒的名单', 'Schindler''s List', 'images/poster/mv-07.svg', '史蒂文·斯皮尔伯格', '连姆·尼森 / 本·金斯利 / 拉尔夫·费因斯', 1993, '美国', '剧情 / 历史 / 战争', 195, 9.6, 1098765, '黑白影像里的克拉科夫，德国商人辛德勒用一份名单买下一千一百条生命。这份名单，就是整个世界的重量。', '2026-12-06 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (8, '盗梦空间', 'Inception', 'images/poster/mv-08.svg', '克里斯托弗·诺兰', '莱昂纳多·迪卡普里奥 / 约瑟夫·高登-莱维特', 2010, '美国', '剧情 / 科幻 / 悬疑', 148, 9.4, 1987654, '柯布带领团队潜入他人梦境植入意念，梦中有梦，层层下坠。最后一幕的陀螺是否停下，成了影史最著名的悬念。', '2026-12-05 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (9, '星际穿越', 'Interstellar', 'images/poster/mv-09.svg', '克里斯托弗·诺兰', '马修·麦康纳 / 安妮·海瑟薇 / 杰西卡·查斯坦', 2014, '美国', '剧情 / 科幻 / 冒险', 169, 9.4, 1876543, '地球荒漠化，库珀穿越虫洞寻找人类新家园。时间在不同引力场里流速不同，父女之间的爱成了唯一能穿越维度的东西。', '2026-12-04 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (10, '楚门的世界', 'The Truman Show', 'images/poster/mv-10.svg', '彼得·威尔', '金·凯瑞 / 劳拉·琳妮 / 艾德·哈里斯', 1998, '美国', '剧情 / 科幻', 103, 9.4, 1654321, '楚门的一生都是一档真人秀，整座小镇是布景，所有人都是演员。当他扬帆撞上画着天空的墙，观众第一次为真实鼓掌。', '2026-12-03 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (11, '忠犬八公的故事', 'Hachi: A Dog''s Tale', 'images/poster/mv-11.svg', '莱塞·霍尔斯道姆', '理查·基尔 / 琼·艾伦', 2009, '美国', '剧情', 93, 9.4, 1432109, '秋田犬八公每天在车站等主人下班，主人去世后，它仍在同一个位置等了九年，直到生命的最后一刻。', '2026-12-02 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (12, '无间道', 'Infernal Affairs', 'images/poster/mv-12.svg', '刘伟强 / 麦兆辉', '刘德华 / 梁朝伟 / 黄秋生 / 曾志伟', 2002, '中国香港', '剧情 / 犯罪 / 悬疑', 101, 9.3, 1543210, '警队卧底与黑帮内鬼，两个身份颠倒的人在天台相遇。警察与匪徒都在扮演别人的角色，最后谁也没能走回自己。', '2026-12-01 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (13, '海上钢琴师', 'La leggenda del pianista sull''oceano', 'images/poster/mv-13.svg', '朱塞佩·托纳多雷', '蒂姆·罗斯 / 普路特·泰勒·文斯', 1998, '意大利', '剧情 / 音乐', 165, 9.3, 1432100, '生于船上、一生未踏陆地的钢琴师一九〇〇，用琴键描述他从未见过的世界。城市的街道有无数条，而他只想守住有限的那八十八个键。', '2026-11-30 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (14, '大话西游之大圣娶亲', 'A Chinese Odyssey Part Two', 'images/poster/mv-14.svg', '刘镇伟', '周星驰 / 吴孟达 / 朱茵', 1995, '中国香港', '喜剧 / 爱情 / 奇幻', 95, 9.2, 1654321, '至尊宝戴上金箍便不能再爱她，不戴金箍便不能救她。那句「曾经有一份真诚的爱情」成了一代人的爱情启蒙。', '2026-12-13 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (15, '疯狂动物城', 'Zootopia', 'images/poster/mv-15.svg', '拜伦·霍华德 / 瑞奇·摩尔', '金妮弗·古德温 / 杰森·贝特曼', 2016, '美国', '动画 / 喜剧 / 冒险', 109, 9.2, 1876540, '兔子朱迪成为动物城第一位兔子警官，与狐狸尼克联手破获失踪案。一部披着童话外衣的偏见与共存寓言。', '2026-12-12 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (16, '让子弹飞', 'Let the Bullets Fly', 'images/poster/mv-16.svg', '姜文', '姜文 / 葛优 / 周润发', 2010, '中国大陆', '剧情 / 喜剧 / 动作', 132, 9, 1432109, '土匪张麻子冒充县长赴任鹅城，与地头蛇黄四郎斗智斗勇。站着把钱挣了，也让子弹再飞一会儿。', '2026-12-11 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (17, '三傻大闹宝莱坞', '3 Idiots', 'images/poster/mv-17.svg', '拉库马·希拉尼', '阿米尔·汗 / 卡琳娜·卡普', 2009, '印度', '剧情 / 喜剧 / 爱情', 171, 9.2, 1654321, '在填鸭式教育的工程学院里，兰彻用「一切顺利」打破了所有人的焦虑。追求卓越，成功自然会追随而来。', '2026-12-10 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (18, '教父', 'The Godfather', 'images/poster/mv-18.svg', '弗朗西斯·福特·科波拉', '马龙·白兰度 / 阿尔·帕西诺', 1972, '美国', '剧情 / 犯罪', 175, 9.3, 987654, '柯里昂家族的权力交接史诗。老教父用尊重换取忠诚，小儿子迈克却在一次次选择中变成了自己最不想成为的人。', '2026-12-09 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (19, '触不可及', 'Intouchables', 'images/poster/mv-19.svg', '奥利维埃·纳卡什 / 埃里克·托莱达诺', '弗朗索瓦·克鲁塞 / 奥玛·希', 2011, '法国', '剧情 / 喜剧', 112, 9.3, 1098765, '瘫痪的富豪菲利普与街头青年德里斯成了彼此生命里的例外。没有同情，只有平等，这才是最好的照顾。', '2026-12-08 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (20, '熔炉', '도가니', 'images/poster/mv-20.svg', '黄东赫', '孔侑 / 郑有美', 2011, '韩国', '剧情', 125, 9.4, 876543, '聋哑学校的性侵丑闻被一位美术老师揭开，真相与权力正面相撞。我们一路奋战，不是为了改变世界，而是为了不让世界改变我们。', '2026-12-07 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (21, '寄生虫', '기생충', 'images/poster/mv-21.svg', '奉俊昊', '宋康昊 / 李善均 / 曹如晶', 2019, '韩国', '剧情 / 喜剧', 132, 8.8, 1234567, '住在半地下室的一家四口逐个潜入富豪宅邸工作，一场暴雨冲垮了两个阶层的伪装，气味成了无法跨越的界限。', '2026-12-06 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (22, '流浪地球', 'The Wandering Earth', 'images/poster/mv-22.svg', '郭帆', '屈楚萧 / 吴京 / 李光洁', 2019, '中国大陆', '科幻 / 灾难', 125, 7.9, 1543210, '太阳即将毁灭，人类为地球装上万座行星发动机开启两千年流浪。带着家园逃跑，是中国科幻给出的答案。', '2026-12-05 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (23, '哪吒之魔童降世', 'Ne Zha', 'images/poster/mv-23.svg', '饺子', '吕艳婷 / 囧森瑟夫 / 瀚墨', 2019, '中国大陆', '动画 / 奇幻', 110, 8.4, 1654321, '魔丸转世的哪吒被全陈塘关视为妖怪，唯有父母与师父相信他。「我命由我不由天」，成了国漫崛起的那句口号。', '2026-12-13 10:20:00');
INSERT INTO zhao_movies (movie_id, title, original_title, cover, director, actors, year, region, genres, duration, rating, rating_count, summary, created_at) VALUES (24, '我不是药神', 'Dying to Survive', 'images/poster/mv-24.svg', '文牧野', '徐峥 / 王传君 / 周一围', 2018, '中国大陆', '剧情 / 喜剧', 117, 9, 1876543, '保健品店老板程勇走私印度仿制药，从赚钱到救命，他最终赔上自己换回一线生机。世界上只有一种病，就是穷病。', '2026-12-12 10:20:00');
-- zhao_movies：共 24 条测试数据

-- ---------- 表：zhao_books ----------
DROP TABLE IF EXISTS zhao_books;
CREATE TABLE zhao_books (
  book_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT    NOT NULL,
  author       TEXT,
  publisher    TEXT,
  publish_date TEXT,
  cover        TEXT,
  isbn         TEXT,
  price        REAL,
  rating       REAL,
  rating_count INTEGER,
  summary      TEXT,
  created_at   TEXT    NOT NULL
);

INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (1, '活着', '余华', '作家出版社', '2012-08', 'images/cover/bk-01.svg', '9787506365437', 28, 9.4, 654321, '福贵从地主少爷败光家产，历经战乱与亲人一个个离去，最后只剩一头老牛与他相伴。活着本身，就是全部的力气。', '2026-12-12 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (2, '百年孤独', '加西亚·马尔克斯', '南海出版公司', '2011-06', 'images/cover/bk-02.svg', '9787544253994', 39.5, 9.3, 543210, '布恩迪亚家族七代人在马孔多镇上循环着相似的名字与命运。多年以后，面对行刑队，奥雷里亚诺会想起那个看冰块的下午。', '2026-12-11 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (3, '三体', '刘慈欣', '重庆出版社', '2008-01', 'images/cover/bk-03.svg', '9787536692930', 23, 9.3, 432109, '一串来自宇宙的信号让人类第一次知道黑暗森林的存在。三体文明的舰队已经启航，而人类的回答只有一个字：该打。', '2026-12-10 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (4, '追风筝的人', '卡勒德·胡赛尼', '上海人民出版社', '2006-05', 'images/cover/bk-04.svg', '9787208061644', 29, 8.9, 398765, '阿米尔与哈桑在喀布尔的巷子里度过童年，一次背叛与一场战争让他们天各一方。为你，千千万万遍。', '2026-12-09 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (5, '解忧杂货店', '东野圭吾', '南海出版公司', '2014-05', 'images/cover/bk-05.svg', '9787544270878', 39.5, 8.5, 387654, '三个小偷躲进废弃的杂货店，随手回了一封三十年前投进卷帘门的求助信，由此串起数个陌生人的命运。', '2026-12-08 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (6, '白夜行', '东野圭吾', '南海出版公司', '2013-03', 'images/cover/bk-06.svg', '9787544258609', 39.5, 9.1, 376543, '雪穗与亮司自幼被一桩凶案连在一起，一个在阳光下扮演完美，一个在黑暗里替她清除障碍。我的天空没有太阳，却有东西代替了太阳。', '2026-12-07 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (7, '平凡的世界', '路遥', '北京十月文艺出版社', '2012-03', 'images/cover/bk-07.svg', '9787530216781', 108, 9, 365432, '孙少安与孙少平兄弟在陕北土地上挣扎、奋斗、相爱与失去。平凡的生活里，也有不平凡的坚持与尊严。', '2026-12-06 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (8, '围城', '钱钟书', '人民文学出版社', '1991-02', 'images/cover/bk-08.svg', '9787020024759', 19, 9, 354321, '方鸿渐带着一张假文凭回国，在婚姻、职场与人情里反复进出。城外的人想进去，城里的人想出来。', '2026-12-05 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (9, '小王子', '圣埃克苏佩里', '人民文学出版社', '2003-08', 'images/cover/bk-09.svg', '9787020042494', 22, 9, 543210, '飞行员在撒哈拉遇见来自 B612 星球的小王子，听他讲述玫瑰、狐狸与六颗星球的故事。本质的东西，眼睛是看不见的。', '2026-12-04 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (10, '人类简史', '尤瓦尔·赫拉利', '中信出版社', '2014-11', 'images/cover/bk-10.svg', '9787508647357', 68, 9.1, 321098, '从认知革命到基因技术，智人如何靠讲故事的能力建立起国家、货币与宗教，成为地球的主宰，又走向何处。', '2026-12-03 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (11, '万历十五年', '黄仁宇', '中华书局', '2007-01', 'images/cover/bk-11.svg', '9787101052039', 18, 8.9, 210987, '公元 1587 年，看似无事发生，却已注定王朝的结局。黄仁宇以大历史观写下皇帝、首辅、将领与思想家的困局。', '2026-12-02 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (12, '月亮与六便士', '毛姆', '上海译文出版社', '2009-10', 'images/cover/bk-12.svg', '9787532749812', 25, 9, 309876, '证券经纪人思特里克兰德中年抛妻弃子去画画，在贫困与病痛中追逐那道月光。满地都是六便士，他却抬头看见了月亮。', '2026-12-01 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (13, '局外人', '加缪', '上海译文出版社', '2010-08', 'images/cover/bk-13.svg', '9787532750375', 22, 9, 198765, '默尔索在母亲葬礼上没有哭，后来在一次偶然中杀了人。审判的真正罪名，似乎是他没有按世界期待的方式悲伤。', '2026-11-30 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (14, '挪威的森林', '村上春树', '上海译文出版社', '2007-07', 'images/cover/bk-14.svg', '9787532741540', 36, 8.5, 287654, '渡边在直子与绿子之间穿行，一边是死亡的阴影，一边是活着的明亮。死并非生的对立面，而是作为生的一部分永存。', '2026-12-13 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (15, '撒哈拉的故事', '三毛', '北京十月文艺出版社', '2011-07', 'images/cover/bk-15.svg', '9787530210499', 32, 8.8, 176543, '三毛与荷西在西属撒哈拉的生活记录：用棺材板做家具，给邻居治病，在沙漠里结婚。荒凉之地也能开出浪漫。', '2026-12-12 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (16, '红楼梦', '曹雪芹', '人民文学出版社', '1996-12', 'images/cover/bk-16.svg', '9787020002207', 59.7, 9.6, 765432, '贾府由盛转衰的百年画卷，宝玉与黛玉的爱情在家族利益的棋盘上无处安放。满纸荒唐言，一把辛酸泪。', '2026-12-11 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (17, '乡土中国', '费孝通', '北京大学出版社', '2012-10', 'images/cover/bk-17.svg', '9787301211366', 28, 9.2, 165432, '从差序格局到礼治秩序，费孝通以十四篇文章解剖中国基层社会的结构，是理解中国人际关系的一把钥匙。', '2026-12-10 10:20:00');
INSERT INTO zhao_books (book_id, title, author, publisher, publish_date, cover, isbn, price, rating, rating_count, summary, created_at) VALUES (18, '沉默的大多数', '王小波', '中国青年出版社', '2009-01', 'images/cover/bk-18.svg', '9787500688334', 28, 9, 154321, '王小波的杂文合集，谈沉默、谈智慧、谈一只特立独行的猪。沉默的大多数里，总要有人开口说话。', '2026-12-09 10:20:00');
-- zhao_books：共 18 条测试数据

-- ---------- 表：zhao_reviews ----------
DROP TABLE IF EXISTS zhao_reviews;
CREATE TABLE zhao_reviews (
  review_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL,
  movie_id     INTEGER,
  book_id      INTEGER,
  score        INTEGER NOT NULL,
  content      TEXT    NOT NULL,
  useful_count INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES zhao_movies (movie_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES zhao_books (book_id) ON DELETE CASCADE
);

INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (1, 2, 1, NULL, 5, '希望是美好的事物，也许是人间至善，而美好的事物永不消逝。二十年凿出的那条隧道，是我看过最浪漫的坚持。', 128, '2026-12-08 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (2, 4, 1, NULL, 5, '每年重看一遍，每次都在安迪爬出下水道张开双臂的那一幕起鸡皮疙瘩。', 86, '2026-12-09 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (3, 3, 2, NULL, 5, '张国荣的程蝶衣是华语影史最无法复制的角色，人戏不分四个字被他演成了命。', 74, '2026-12-09 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (4, 2, 6, NULL, 5, '小时候看是奇幻冒险，长大后再看全是成年人的隐喻：名字、工作、贪欲，还有回不去的来路。', 65, '2026-12-10 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (5, 4, 8, NULL, 4, '结构精巧到像一枚齿轮，梦境层层嵌套，最后那个陀螺转得人心慌。', 41, '2026-12-11 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (6, 3, 12, NULL, 5, '天台那场戏，两个身份错位的人对视，谁都没有赢。港片黄金时代的巅峰。', 59, '2026-12-12 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (7, 2, 24, NULL, 5, '笑着进去，哭着出来。程勇在法庭上的那段话，把这个时代的疼都说了。', 97, '2026-12-13 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (8, 3, NULL, 1, 5, '余华的笔冷得像刀，读完《活着》才明白，活着不需要理由，活着本身就是理由。', 112, '2026-12-08 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (9, 2, NULL, 3, 5, '黑暗森林法则一出来，整个宇宙的写法都被改写了。中国科幻的天花板。', 88, '2026-12-10 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (10, 4, NULL, 6, 5, '两条线并行推进，越读到后面越冷。东野圭吾把「共犯」写成了最深的羁绊。', 53, '2026-12-11 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (11, 3, NULL, 16, 5, '每次重读都有新发现，判词与诗句像谜面，曹雪芹把一整个时代缝进了大观园。', 76, '2026-12-12 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (12, 2, NULL, 10, 4, '视角宏大，把七万年压缩进一本书，读完会对「人类」这个词产生陌生感。', 34, '2026-12-13 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (13, 5, 1, NULL, 5, '二刷依然震撼，肖申克的救赎的每个细节都在为结尾服务，值得一张大银幕的票。', 25, '2026-12-08 09:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (14, 6, 1, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 32, '2026-12-05 10:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (15, 7, 1, NULL, 4, '剧本有想法，表演也在线，但瑕不掩瑜，值得一张电影票。', 27, '2026-12-02 11:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (16, 8, 1, NULL, 5, '散场后一个人走了两站路才缓过来，情绪一直压到最后一刻才炸开。', 46, '2026-11-29 12:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (17, 9, 1, NULL, 5, '这些年看过不少同类型的片子，肖申克的救赎仍是最好的那一档，没有一处是废笔。', 53, '2026-11-26 13:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (18, 10, 1, NULL, 5, '《肖申克的救赎》是那种看完会沉默很久的电影，值得一张大银幕的票。', 14, '2026-11-23 14:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (19, 11, 1, NULL, 5, '二刷依然震撼，肖申克的救赎的每个细节都在为结尾服务，后劲比想象中大得多。', 21, '2026-11-20 15:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (20, 12, 1, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 28, '2026-11-17 16:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (21, 2, 1, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 35, '2026-11-14 17:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (22, 3, 1, NULL, 4, '整体很扎实，肖申克的救赎中段稍微拖了一点，不靠煽情取胜，反而更有力量。', 30, '2026-11-11 18:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (23, 8, 2, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 38, '2026-12-03 10:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (24, 9, 2, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 45, '2026-11-30 11:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (25, 10, 2, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 52, '2026-11-27 12:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (26, 11, 2, NULL, 5, '这些年看过不少同类型的片子，霸王别姬仍是最好的那一档，值得一张大银幕的票。', 13, '2026-11-24 13:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (27, 12, 2, NULL, 5, '《霸王别姬》是那种看完会沉默很久的电影，后劲比想象中大得多。', 20, '2026-11-21 14:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (28, 2, 2, NULL, 4, '喜欢它对情绪的克制，是这个档期里少见的稳。', 15, '2026-11-18 15:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (29, 3, 2, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 34, '2026-11-15 16:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (30, 4, 2, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 41, '2026-11-12 17:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (31, 5, 2, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 48, '2026-11-09 18:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (32, 6, 2, NULL, 4, '故事讲得清楚，人物也立得住，是这个档期里少见的稳。', 43, '2026-11-06 19:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (33, 7, 2, NULL, 5, '《霸王别姬》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 16, '2026-12-13 08:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (34, 11, 3, NULL, 4, '剧本有想法，表演也在线，差一点点就能到满分。', 39, '2026-11-28 11:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (35, 12, 3, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 12, '2026-11-25 12:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (36, 2, 3, NULL, 5, '这些年看过不少同类型的片子，阿甘正传仍是最好的那一档，后劲比想象中大得多。', 19, '2026-11-22 13:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (37, 3, 3, NULL, 5, '《阿甘正传》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 26, '2026-11-19 14:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (38, 4, 3, NULL, 5, '二刷依然震撼，阿甘正传的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 33, '2026-11-16 15:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (39, 5, 3, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 40, '2026-11-13 16:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (40, 6, 3, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 47, '2026-11-10 17:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (41, 7, 3, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 54, '2026-11-07 18:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (42, 8, 3, NULL, 4, '故事讲得清楚，人物也立得住，差一点点就能到满分。', 3, '2026-11-04 19:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (43, 9, 3, NULL, 5, '《阿甘正传》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 22, '2026-12-11 08:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (44, 10, 3, NULL, 5, '二刷依然震撼，阿甘正传的每个细节都在为结尾服务，没有一处是废笔。', 29, '2026-12-08 09:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (45, 11, 3, NULL, 5, '摄影、配乐、表演全部在线，值得一张大银幕的票。', 36, '2026-12-05 10:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (46, 3, 4, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 18, '2026-11-23 12:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (47, 4, 4, NULL, 5, '这些年看过不少同类型的片子，泰坦尼克号仍是最好的那一档，看完只想安静地坐一会儿。', 25, '2026-11-20 13:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (48, 5, 4, NULL, 5, '《泰坦尼克号》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 32, '2026-11-17 14:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (49, 6, 4, NULL, 5, '二刷依然震撼，泰坦尼克号的每个细节都在为结尾服务，没有一处是废笔。', 39, '2026-11-14 15:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (50, 7, 4, NULL, 5, '摄影、配乐、表演全部在线，值得一张大银幕的票。', 46, '2026-11-11 16:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (51, 8, 4, NULL, 4, '技术层面几乎挑不出毛病，是这个档期里少见的稳。', 41, '2026-11-08 17:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (52, 9, 4, NULL, 5, '散场后一个人走了两站路才缓过来，看完只想安静地坐一会儿。', 14, '2026-11-05 18:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (53, 10, 4, NULL, 5, '这些年看过不少同类型的片子，泰坦尼克号仍是最好的那一档，情绪一直压到最后一刻才炸开。', 21, '2026-12-12 19:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (54, 11, 4, NULL, 5, '《泰坦尼克号》是那种看完会沉默很久的电影，没有一处是废笔。', 28, '2026-12-09 08:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (55, 6, 5, NULL, 5, '这些年看过不少同类型的片子，这个杀手不太冷仍是最好的那一档，情绪一直压到最后一刻才炸开。', 31, '2026-11-18 13:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (56, 7, 5, NULL, 5, '《这个杀手不太冷》是那种看完会沉默很久的电影，没有一处是废笔。', 38, '2026-11-15 14:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (57, 8, 5, NULL, 5, '二刷依然震撼，这个杀手不太冷的每个细节都在为结尾服务，值得一张大银幕的票。', 45, '2026-11-12 15:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (58, 9, 5, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 52, '2026-11-09 16:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (59, 10, 5, NULL, 5, '把很重的情感拍得毫不费力，看完只想安静地坐一会儿。', 13, '2026-11-06 17:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (60, 11, 5, NULL, 4, '整体很扎实，这个杀手不太冷中段稍微拖了一点，不靠煽情取胜，反而更有力量。', 8, '2026-12-13 18:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (61, 12, 5, NULL, 4, '故事讲得清楚，人物也立得住，但瑕不掩瑜，值得一张电影票。', 15, '2026-12-10 19:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (62, 2, 5, NULL, 5, '《这个杀手不太冷》是那种看完会沉默很久的电影，值得一张大银幕的票。', 34, '2026-12-07 08:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (63, 3, 5, NULL, 5, '二刷依然震撼，这个杀手不太冷的每个细节都在为结尾服务，后劲比想象中大得多。', 41, '2026-12-04 09:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (64, 4, 5, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 48, '2026-12-01 10:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (65, 9, 6, NULL, 4, '故事讲得清楚，人物也立得住，但瑕不掩瑜，值得一张电影票。', 32, '2026-11-13 14:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (66, 10, 6, NULL, 5, '二刷依然震撼，千与千寻的每个细节都在为结尾服务，后劲比想象中大得多。', 51, '2026-11-10 15:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (67, 11, 6, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 12, '2026-11-07 16:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (68, 12, 6, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 19, '2026-11-04 17:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (69, 2, 6, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 26, '2026-12-11 18:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (70, 3, 6, NULL, 5, '这些年看过不少同类型的片子，千与千寻仍是最好的那一档，值得一张大银幕的票。', 33, '2026-12-08 19:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (71, 4, 6, NULL, 5, '《千与千寻》是那种看完会沉默很久的电影，后劲比想象中大得多。', 40, '2026-12-05 08:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (72, 5, 6, NULL, 5, '二刷依然震撼，千与千寻的每个细节都在为结尾服务，看完只想安静地坐一会儿。', 47, '2026-12-02 09:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (73, 6, 6, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 54, '2026-11-29 10:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (74, 7, 6, NULL, 4, '整体很扎实，千与千寻中段稍微拖了一点，是这个档期里少见的稳。', 3, '2026-11-26 11:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (75, 8, 6, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 22, '2026-11-23 12:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (76, 12, 7, NULL, 4, '喜欢它对情绪的克制，差一点点就能到满分。', 45, '2026-11-08 15:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (77, 2, 7, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 18, '2026-11-05 16:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (78, 3, 7, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 25, '2026-12-12 17:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (79, 4, 7, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 32, '2026-12-09 18:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (80, 5, 7, NULL, 5, '这些年看过不少同类型的片子，辛德勒的名单仍是最好的那一档，后劲比想象中大得多。', 39, '2026-12-06 19:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (81, 6, 7, NULL, 4, '喜欢它对情绪的克制，不靠煽情取胜，反而更有力量。', 34, '2026-12-03 08:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (82, 7, 7, NULL, 5, '二刷依然震撼，辛德勒的名单的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 53, '2026-11-30 09:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (83, 8, 7, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 14, '2026-11-27 10:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (84, 9, 7, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 21, '2026-11-24 11:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (85, 10, 7, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 28, '2026-11-21 12:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (86, 11, 7, NULL, 5, '这些年看过不少同类型的片子，辛德勒的名单仍是最好的那一档，看完只想安静地坐一会儿。', 35, '2026-11-18 13:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (87, 12, 7, NULL, 5, '《辛德勒的名单》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 42, '2026-11-15 14:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (88, 4, 8, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 24, '2026-12-13 16:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (89, 5, 8, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 31, '2026-12-10 17:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (90, 6, 8, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 38, '2026-12-07 18:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (91, 7, 8, NULL, 5, '这些年看过不少同类型的片子，盗梦空间仍是最好的那一档，看完只想安静地坐一会儿。', 45, '2026-12-04 19:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (92, 8, 8, NULL, 5, '《盗梦空间》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 52, '2026-12-01 08:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (93, 9, 8, NULL, 5, '二刷依然震撼，盗梦空间的每个细节都在为结尾服务，没有一处是废笔。', 13, '2026-11-28 09:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (94, 10, 8, NULL, 5, '摄影、配乐、表演全部在线，值得一张大银幕的票。', 20, '2026-11-25 10:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (95, 11, 8, NULL, 5, '把很重的情感拍得毫不费力，后劲比想象中大得多。', 27, '2026-11-22 11:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (96, 12, 8, NULL, 4, '故事讲得清楚，人物也立得住，但瑕不掩瑜，值得一张电影票。', 22, '2026-11-19 12:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (97, 7, 9, NULL, 5, '把很重的情感拍得毫不费力，后劲比想象中大得多。', 37, '2026-12-08 17:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (98, 8, 9, NULL, 5, '散场后一个人走了两站路才缓过来，看完只想安静地坐一会儿。', 44, '2026-12-05 18:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (99, 9, 9, NULL, 5, '这些年看过不少同类型的片子，星际穿越仍是最好的那一档，情绪一直压到最后一刻才炸开。', 51, '2026-12-02 19:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (100, 10, 9, NULL, 5, '《星际穿越》是那种看完会沉默很久的电影，没有一处是废笔。', 12, '2026-11-29 08:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (101, 11, 9, NULL, 5, '二刷依然震撼，星际穿越的每个细节都在为结尾服务，值得一张大银幕的票。', 19, '2026-11-26 09:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (102, 12, 9, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 26, '2026-11-23 10:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (103, 2, 9, NULL, 4, '整体很扎实，星际穿越中段稍微拖了一点，但瑕不掩瑜，值得一张电影票。', 21, '2026-11-20 11:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (104, 3, 9, NULL, 5, '散场后一个人走了两站路才缓过来，情绪一直压到最后一刻才炸开。', 40, '2026-11-17 12:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (105, 4, 9, NULL, 4, '喜欢它对情绪的克制，差一点点就能到满分。', 35, '2026-11-14 13:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (106, 5, 9, NULL, 5, '《星际穿越》是那种看完会沉默很久的电影，值得一张大银幕的票。', 54, '2026-11-11 14:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (107, 10, 10, NULL, 4, '整体很扎实，楚门的世界中段稍微拖了一点，但瑕不掩瑜，值得一张电影票。', 38, '2026-12-03 18:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (108, 11, 10, NULL, 5, '这些年看过不少同类型的片子，楚门的世界仍是最好的那一档，没有一处是废笔。', 57, '2026-11-30 19:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (109, 12, 10, NULL, 5, '《楚门的世界》是那种看完会沉默很久的电影，值得一张大银幕的票。', 18, '2026-11-27 08:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (110, 2, 10, NULL, 5, '二刷依然震撼，楚门的世界的每个细节都在为结尾服务，后劲比想象中大得多。', 25, '2026-11-24 09:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (111, 3, 10, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 32, '2026-11-21 10:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (112, 4, 10, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 39, '2026-11-18 11:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (113, 5, 10, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 46, '2026-11-15 12:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (114, 6, 10, NULL, 4, '喜欢它对情绪的克制，不靠煽情取胜，反而更有力量。', 41, '2026-11-12 13:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (115, 7, 10, NULL, 5, '《楚门的世界》是那种看完会沉默很久的电影，后劲比想象中大得多。', 14, '2026-11-09 14:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (116, 8, 10, NULL, 5, '二刷依然震撼，楚门的世界的每个细节都在为结尾服务，看完只想安静地坐一会儿。', 21, '2026-11-06 15:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (117, 9, 10, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 28, '2026-12-13 16:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (118, 2, 11, NULL, 5, '这些年看过不少同类型的片子，忠犬八公的故事仍是最好的那一档，值得一张大银幕的票。', 17, '2026-11-28 19:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (119, 3, 11, NULL, 5, '《忠犬八公的故事》是那种看完会沉默很久的电影，后劲比想象中大得多。', 24, '2026-11-25 08:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (120, 4, 11, NULL, 5, '二刷依然震撼，忠犬八公的故事的每个细节都在为结尾服务，看完只想安静地坐一会儿。', 31, '2026-11-22 09:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (121, 5, 11, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 38, '2026-11-19 10:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (122, 6, 11, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 45, '2026-11-16 11:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (123, 7, 11, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 52, '2026-11-13 12:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (124, 8, 11, NULL, 5, '这些年看过不少同类型的片子，忠犬八公的故事仍是最好的那一档，后劲比想象中大得多。', 13, '2026-11-10 13:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (125, 9, 11, NULL, 4, '剧本有想法，表演也在线，是这个档期里少见的稳。', 8, '2026-11-07 14:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (126, 10, 11, NULL, 5, '二刷依然震撼，忠犬八公的故事的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 27, '2026-11-04 15:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (127, 11, 11, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 34, '2026-12-11 16:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (128, 12, 11, NULL, 4, '故事讲得清楚，人物也立得住，但瑕不掩瑜，值得一张电影票。', 29, '2026-12-08 17:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (129, 2, 11, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 48, '2026-12-05 18:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (130, 5, 12, NULL, 5, '《无间道》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 30, '2026-11-23 08:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (131, 6, 12, NULL, 5, '二刷依然震撼，无间道的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 37, '2026-11-20 09:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (132, 7, 12, NULL, 3, '前半小时很抓人，后半段有点泄气，只能算合格。', 32, '2026-11-17 10:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (133, 8, 12, NULL, 4, '整体很扎实，无间道中段稍微拖了一点，不靠煽情取胜，反而更有力量。', 39, '2026-11-14 11:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (134, 9, 12, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 12, '2026-11-11 12:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (135, 10, 12, NULL, 5, '这些年看过不少同类型的片子，无间道仍是最好的那一档，看完只想安静地坐一会儿。', 19, '2026-11-08 13:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (136, 11, 12, NULL, 4, '剧本有想法，表演也在线，差一点点就能到满分。', 14, '2026-11-05 14:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (137, 12, 12, NULL, 5, '二刷依然震撼，无间道的每个细节都在为结尾服务，没有一处是废笔。', 33, '2026-12-12 15:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (138, 2, 12, NULL, 5, '摄影、配乐、表演全部在线，值得一张大银幕的票。', 40, '2026-12-09 16:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (139, 8, 13, NULL, 4, '剧本有想法，表演也在线，差一点点就能到满分。', 31, '2026-11-18 09:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (140, 9, 13, NULL, 4, '技术层面几乎挑不出毛病，不靠煽情取胜，反而更有力量。', 38, '2026-11-15 10:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (141, 10, 13, NULL, 5, '把很重的情感拍得毫不费力，后劲比想象中大得多。', 57, '2026-11-12 11:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (142, 11, 13, NULL, 5, '散场后一个人走了两站路才缓过来，看完只想安静地坐一会儿。', 18, '2026-11-09 12:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (143, 12, 13, NULL, 5, '这些年看过不少同类型的片子，海上钢琴师仍是最好的那一档，情绪一直压到最后一刻才炸开。', 25, '2026-11-06 13:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (144, 2, 13, NULL, 5, '《海上钢琴师》是那种看完会沉默很久的电影，没有一处是废笔。', 32, '2026-12-13 14:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (145, 3, 13, NULL, 5, '二刷依然震撼，海上钢琴师的每个细节都在为结尾服务，值得一张大银幕的票。', 39, '2026-12-10 15:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (146, 4, 13, NULL, 4, '整体很扎实，海上钢琴师中段稍微拖了一点，是这个档期里少见的稳。', 34, '2026-12-07 16:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (147, 5, 13, NULL, 3, '视听不错，剧本偏平，适合周末在家随便看看。', 41, '2026-12-04 17:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (148, 6, 13, NULL, 5, '散场后一个人走了两站路才缓过来，情绪一直压到最后一刻才炸开。', 14, '2026-12-01 18:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (149, 11, 14, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 56, '2026-11-13 10:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (150, 12, 14, NULL, 5, '把很重的情感拍得毫不费力，看完只想安静地坐一会儿。', 17, '2026-11-10 11:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (151, 2, 14, NULL, 5, '散场后一个人走了两站路才缓过来，情绪一直压到最后一刻才炸开。', 24, '2026-11-07 12:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (152, 3, 14, NULL, 5, '这些年看过不少同类型的片子，大话西游之大圣娶亲仍是最好的那一档，没有一处是废笔。', 31, '2026-11-04 13:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (153, 4, 14, NULL, 4, '剧本有想法，表演也在线，但瑕不掩瑜，值得一张电影票。', 26, '2026-12-11 14:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (154, 5, 14, NULL, 4, '技术层面几乎挑不出毛病，是这个档期里少见的稳。', 33, '2026-12-08 15:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (155, 6, 14, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 52, '2026-12-05 16:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (156, 7, 14, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 13, '2026-12-02 17:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (157, 8, 14, NULL, 4, '喜欢它对情绪的克制，但瑕不掩瑜，值得一张电影票。', 8, '2026-11-29 18:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (158, 9, 14, NULL, 5, '这些年看过不少同类型的片子，大话西游之大圣娶亲仍是最好的那一档，值得一张大银幕的票。', 27, '2026-11-26 19:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (159, 10, 14, NULL, 3, '中规中矩，大话西游之大圣娶亲该有的都有，只能算合格。', 22, '2026-11-23 08:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (160, 3, 15, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 23, '2026-11-08 11:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (161, 4, 15, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 30, '2026-11-05 12:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (162, 5, 15, NULL, 5, '这些年看过不少同类型的片子，疯狂动物城仍是最好的那一档，值得一张大银幕的票。', 37, '2026-12-12 13:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (163, 6, 15, NULL, 5, '《疯狂动物城》是那种看完会沉默很久的电影，后劲比想象中大得多。', 44, '2026-12-09 14:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (164, 7, 15, NULL, 3, '完成度尚可，只是缺少记忆点，适合周末在家随便看看。', 39, '2026-12-06 15:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (165, 8, 15, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 12, '2026-12-03 16:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (166, 9, 15, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 19, '2026-11-30 17:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (167, 10, 15, NULL, 4, '喜欢它对情绪的克制，是这个档期里少见的稳。', 14, '2026-11-27 18:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (168, 11, 15, NULL, 4, '剧本有想法，表演也在线，差一点点就能到满分。', 21, '2026-11-24 19:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (169, 12, 15, NULL, 5, '《疯狂动物城》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 40, '2026-11-21 08:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (170, 2, 15, NULL, 5, '二刷依然震撼，疯狂动物城的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 47, '2026-11-18 09:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (171, 3, 15, NULL, 4, '故事讲得清楚，人物也立得住，是这个档期里少见的稳。', 42, '2026-11-15 10:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (172, 6, 16, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 36, '2026-12-13 12:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (173, 7, 16, NULL, 5, '这些年看过不少同类型的片子，让子弹飞仍是最好的那一档，后劲比想象中大得多。', 43, '2026-12-10 13:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (174, 8, 16, NULL, 5, '《让子弹飞》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 50, '2026-12-07 14:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (175, 9, 16, NULL, 4, '技术层面几乎挑不出毛病，不靠煽情取胜，反而更有力量。', 45, '2026-12-04 15:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (176, 10, 16, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 18, '2026-12-01 16:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (177, 11, 16, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 25, '2026-11-28 17:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (178, 12, 16, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 32, '2026-11-25 18:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (179, 2, 16, NULL, 3, '完成度尚可，只是缺少记忆点，就是少了点让人记住的瞬间。', 27, '2026-11-22 19:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (180, 3, 16, NULL, 4, '技术层面几乎挑不出毛病，但瑕不掩瑜，值得一张电影票。', 34, '2026-11-19 08:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (181, 9, 17, NULL, 4, '喜欢它对情绪的克制，差一点点就能到满分。', 37, '2026-12-08 13:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (182, 10, 17, NULL, 5, '《三傻大闹宝莱坞》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 56, '2026-12-05 14:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (183, 11, 17, NULL, 5, '二刷依然震撼，三傻大闹宝莱坞的每个细节都在为结尾服务，没有一处是废笔。', 17, '2026-12-02 15:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (184, 12, 17, NULL, 4, '整体很扎实，三傻大闹宝莱坞中段稍微拖了一点，是这个档期里少见的稳。', 12, '2026-11-29 16:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (185, 2, 17, NULL, 5, '把很重的情感拍得毫不费力，后劲比想象中大得多。', 31, '2026-11-26 17:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (186, 3, 17, NULL, 3, '前半小时很抓人，后半段有点泄气，就是少了点让人记住的瞬间。', 26, '2026-11-23 18:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (187, 4, 17, NULL, 4, '剧本有想法，表演也在线，但瑕不掩瑜，值得一张电影票。', 33, '2026-11-20 19:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (188, 5, 17, NULL, 5, '《三傻大闹宝莱坞》是那种看完会沉默很久的电影，没有一处是废笔。', 52, '2026-11-17 08:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (189, 6, 17, NULL, 5, '二刷依然震撼，三傻大闹宝莱坞的每个细节都在为结尾服务，值得一张大银幕的票。', 13, '2026-11-14 09:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (190, 7, 17, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 20, '2026-11-11 10:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (191, 12, 18, NULL, 5, '《教父》是那种看完会沉默很久的电影，没有一处是废笔。', 16, '2026-12-03 14:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (192, 2, 18, NULL, 4, '技术层面几乎挑不出毛病，是这个档期里少见的稳。', 11, '2026-11-30 15:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (193, 3, 18, NULL, 5, '摄影、配乐、表演全部在线，后劲比想象中大得多。', 30, '2026-11-27 16:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (194, 4, 18, NULL, 5, '把很重的情感拍得毫不费力，看完只想安静地坐一会儿。', 37, '2026-11-24 17:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (195, 5, 18, NULL, 3, '前半小时很抓人，后半段有点泄气，适合周末在家随便看看。', 32, '2026-11-21 18:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (196, 6, 18, NULL, 5, '这些年看过不少同类型的片子，教父仍是最好的那一档，没有一处是废笔。', 51, '2026-11-18 19:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (197, 7, 18, NULL, 5, '《教父》是那种看完会沉默很久的电影，值得一张大银幕的票。', 12, '2026-11-15 08:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (198, 8, 18, NULL, 4, '整体很扎实，教父中段稍微拖了一点，不靠煽情取胜，反而更有力量。', 7, '2026-11-12 09:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (199, 9, 18, NULL, 5, '摄影、配乐、表演全部在线，看完只想安静地坐一会儿。', 26, '2026-11-09 10:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (200, 10, 18, NULL, 4, '喜欢它对情绪的克制，是这个档期里少见的稳。', 21, '2026-11-06 11:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (201, 11, 18, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 40, '2026-12-13 12:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (202, 4, 19, NULL, 5, '二刷依然震撼，触不可及的每个细节都在为结尾服务，后劲比想象中大得多。', 29, '2026-11-28 15:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (203, 5, 19, NULL, 4, '整体很扎实，触不可及中段稍微拖了一点，不靠煽情取胜，反而更有力量。', 24, '2026-11-25 16:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (204, 6, 19, NULL, 5, '把很重的情感拍得毫不费力，情绪一直压到最后一刻才炸开。', 43, '2026-11-22 17:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (205, 7, 19, NULL, 4, '喜欢它对情绪的克制，是这个档期里少见的稳。', 38, '2026-11-19 18:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (206, 8, 19, NULL, 5, '这些年看过不少同类型的片子，触不可及仍是最好的那一档，值得一张大银幕的票。', 57, '2026-11-16 19:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (207, 9, 19, NULL, 4, '技术层面几乎挑不出毛病，不靠煽情取胜，反而更有力量。', 6, '2026-11-13 08:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (208, 10, 19, NULL, 5, '二刷依然震撼，触不可及的每个细节都在为结尾服务，看完只想安静地坐一会儿。', 25, '2026-11-10 09:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (209, 11, 19, NULL, 3, '前半小时很抓人，后半段有点泄气，就是少了点让人记住的瞬间。', 20, '2026-11-07 10:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (210, 12, 19, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 39, '2026-11-04 11:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (211, 2, 19, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 46, '2026-12-11 12:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (212, 3, 19, NULL, 5, '这些年看过不少同类型的片子，触不可及仍是最好的那一档，后劲比想象中大得多。', 53, '2026-12-08 13:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (213, 4, 19, NULL, 5, '《触不可及》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 14, '2026-12-05 14:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (214, 7, 20, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 42, '2026-11-23 16:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (215, 8, 20, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 49, '2026-11-20 17:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (216, 9, 20, NULL, 5, '散场后一个人走了两站路才缓过来，值得一张大银幕的票。', 56, '2026-11-17 18:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (217, 10, 20, NULL, 5, '这些年看过不少同类型的片子，熔炉仍是最好的那一档，后劲比想象中大得多。', 17, '2026-11-14 19:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (218, 11, 20, NULL, 5, '《熔炉》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 24, '2026-11-11 08:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (219, 12, 20, NULL, 4, '整体很扎实，熔炉中段稍微拖了一点，是这个档期里少见的稳。', 19, '2026-11-08 09:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (220, 2, 20, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 38, '2026-11-05 10:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (221, 3, 20, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 45, '2026-12-12 11:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (222, 4, 20, NULL, 5, '散场后一个人走了两站路才缓过来，后劲比想象中大得多。', 52, '2026-12-09 12:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (223, 10, 21, NULL, 5, '把很重的情感拍得毫不费力，值得一张大银幕的票。', 55, '2026-11-18 17:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (224, 11, 21, NULL, 3, '前半小时很抓人，后半段有点泄气，适合周末在家随便看看。', 4, '2026-11-15 18:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (225, 12, 21, NULL, 4, '剧本有想法，表演也在线，但瑕不掩瑜，值得一张电影票。', 11, '2026-11-12 19:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (226, 2, 21, NULL, 5, '《寄生虫》是那种看完会沉默很久的电影，情绪一直压到最后一刻才炸开。', 30, '2026-11-09 08:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (227, 3, 21, NULL, 4, '整体很扎实，寄生虫中段稍微拖了一点，差一点点就能到满分。', 25, '2026-11-06 09:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (228, 4, 21, NULL, 5, '摄影、配乐、表演全部在线，值得一张大银幕的票。', 44, '2026-12-13 10:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (229, 5, 21, NULL, 5, '把很重的情感拍得毫不费力，后劲比想象中大得多。', 51, '2026-12-10 11:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (230, 6, 21, NULL, 5, '散场后一个人走了两站路才缓过来，看完只想安静地坐一会儿。', 12, '2026-12-07 12:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (231, 7, 21, NULL, 4, '技术层面几乎挑不出毛病，差一点点就能到满分。', 7, '2026-12-04 13:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (232, 8, 21, NULL, 3, '前半小时很抓人，后半段有点泄气，就是少了点让人记住的瞬间。', 14, '2026-12-01 14:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (233, 2, 22, NULL, 5, '散场后一个人走了两站路才缓过来，看完只想安静地坐一会儿。', 22, '2026-11-13 18:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (234, 3, 22, NULL, 4, '剧本有想法，表演也在线，是这个档期里少见的稳。', 17, '2026-11-10 19:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (235, 4, 22, NULL, 3, '中规中矩，流浪地球该有的都有，适合周末在家随便看看。', 24, '2026-11-07 08:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (236, 5, 22, NULL, 5, '二刷依然震撼，流浪地球的每个细节都在为结尾服务，值得一张大银幕的票。', 43, '2026-11-04 09:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (237, 6, 22, NULL, 2, '宣传比正片好看，节奏让我有点坐不住。', 38, '2026-12-11 10:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (238, 7, 22, NULL, 4, '喜欢它对情绪的克制，是这个档期里少见的稳。', 45, '2026-12-08 11:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (239, 8, 22, NULL, 5, '散场后一个人走了两站路才缓过来，情绪一直压到最后一刻才炸开。', 18, '2026-12-05 12:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (240, 9, 22, NULL, 3, '视听不错，剧本偏平，就是少了点让人记住的瞬间。', 13, '2026-12-02 13:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (241, 10, 22, NULL, 4, '整体很扎实，流浪地球中段稍微拖了一点，但瑕不掩瑜，值得一张电影票。', 20, '2026-11-29 14:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (242, 11, 22, NULL, 5, '二刷依然震撼，流浪地球的每个细节都在为结尾服务，后劲比想象中大得多。', 39, '2026-11-26 15:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (243, 12, 22, NULL, 3, '中规中矩，流浪地球该有的都有，就是少了点让人记住的瞬间。', 34, '2026-11-23 16:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (244, 5, 23, NULL, 5, '这些年看过不少同类型的片子，哪吒之魔童降世仍是最好的那一档，没有一处是废笔。', 35, '2026-11-08 19:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (245, 6, 23, NULL, 4, '技术层面几乎挑不出毛病，不靠煽情取胜，反而更有力量。', 30, '2026-11-05 08:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (246, 7, 23, NULL, 5, '二刷依然震撼，哪吒之魔童降世的每个细节都在为结尾服务，后劲比想象中大得多。', 49, '2026-12-12 09:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (247, 8, 23, NULL, 4, '故事讲得清楚，人物也立得住，是这个档期里少见的稳。', 44, '2026-12-09 10:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (248, 9, 23, NULL, 3, '完成度尚可，只是缺少记忆点，只能算合格。', 5, '2026-12-06 11:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (249, 10, 23, NULL, 5, '散场后一个人走了两站路才缓过来，没有一处是废笔。', 24, '2026-12-03 12:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (250, 11, 23, NULL, 2, '宣传比正片好看，节奏让我有点坐不住。', 19, '2026-11-30 13:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (251, 12, 23, NULL, 4, '整体很扎实，哪吒之魔童降世中段稍微拖了一点，是这个档期里少见的稳。', 26, '2026-11-27 14:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (252, 2, 23, NULL, 3, '完成度尚可，只是缺少记忆点，就是少了点让人记住的瞬间。', 33, '2026-11-24 15:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (253, 3, 23, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 52, '2026-11-21 16:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (254, 4, 23, NULL, 3, '视听不错，剧本偏平，只能算合格。', 1, '2026-11-18 17:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (255, 5, 23, NULL, 4, '技术层面几乎挑不出毛病，是这个档期里少见的稳。', 8, '2026-11-15 18:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (256, 8, 24, NULL, 4, '技术层面几乎挑不出毛病，但瑕不掩瑜，值得一张电影票。', 36, '2026-12-13 08:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (257, 9, 24, NULL, 5, '二刷依然震撼，我不是药神的每个细节都在为结尾服务，看完只想安静地坐一会儿。', 55, '2026-12-10 09:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (258, 10, 24, NULL, 5, '摄影、配乐、表演全部在线，情绪一直压到最后一刻才炸开。', 16, '2026-12-07 10:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (259, 11, 24, NULL, 5, '把很重的情感拍得毫不费力，没有一处是废笔。', 23, '2026-12-04 11:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (260, 12, 24, NULL, 3, '中规中矩，我不是药神该有的都有，适合周末在家随便看看。', 18, '2026-12-01 12:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (261, 2, 24, NULL, 4, '技术层面几乎挑不出毛病，是这个档期里少见的稳。', 25, '2026-11-28 13:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (262, 3, 24, NULL, 5, '《我不是药神》是那种看完会沉默很久的电影，看完只想安静地坐一会儿。', 44, '2026-11-25 14:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (263, 4, 24, NULL, 5, '二刷依然震撼，我不是药神的每个细节都在为结尾服务，情绪一直压到最后一刻才炸开。', 51, '2026-11-22 15:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (264, 5, 24, NULL, 5, '摄影、配乐、表演全部在线，没有一处是废笔。', 12, '2026-11-19 16:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (265, 5, NULL, 1, 5, '一口气读到凌晨，把很难讲的东西讲得特别诚实。', 25, '2026-12-08 09:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (266, 6, NULL, 1, 5, '文字干净有力量，活着推荐给每一个人。', 32, '2026-12-05 10:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (267, 7, NULL, 1, 5, '读之前以为是任务，读之后变成了享受，让我舍不得读完。', 39, '2026-12-02 11:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (268, 8, NULL, 1, 5, '合上书的那一刻有点失落，很多句子想抄下来。', 46, '2026-11-29 12:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (269, 9, NULL, 1, 5, '很久没有遇到这么诚实的文字了，值得反复重读。', 53, '2026-11-26 13:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (270, 10, NULL, 1, 4, '有些段落特别打动我，适合慢慢看。', 2, '2026-11-23 14:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (271, 11, NULL, 1, 4, '视角不大但写得很深，不是完美的书，但确实是好书。', 9, '2026-11-20 15:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (272, 12, NULL, 1, 5, '文字干净有力量，让我舍不得读完。', 28, '2026-11-17 16:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (273, 2, NULL, 1, 5, '读之前以为是任务，读之后变成了享受，很多句子想抄下来。', 35, '2026-11-14 17:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (274, 3, NULL, 1, 5, '合上书的那一刻有点失落，值得反复重读。', 42, '2026-11-11 18:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (275, 8, NULL, 2, 4, '有些段落特别打动我，适合慢慢看。', 26, '2026-12-03 10:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (276, 9, NULL, 2, 5, '读之前以为是任务，读之后变成了享受，很多句子想抄下来。', 45, '2026-11-30 11:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (277, 10, NULL, 2, 4, '结构扎实，观点清晰，中间几章略啰嗦，但整体很值得。', 40, '2026-11-27 12:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (278, 11, NULL, 2, 5, '很久没有遇到这么诚实的文字了，把很难讲的东西讲得特别诚实。', 13, '2026-11-24 13:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (279, 12, NULL, 2, 4, '有些段落特别打动我，不是完美的书，但确实是好书。', 8, '2026-11-21 14:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (280, 2, NULL, 2, 5, '一口气读到凌晨，让我舍不得读完。', 27, '2026-11-18 15:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (281, 3, NULL, 2, 5, '文字干净有力量，很多句子想抄下来。', 34, '2026-11-15 16:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (282, 4, NULL, 2, 5, '读之前以为是任务，读之后变成了享受，值得反复重读。', 41, '2026-11-12 17:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (283, 5, NULL, 2, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 48, '2026-11-09 18:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (284, 6, NULL, 2, 3, '信息量够，文笔普通，适合通勤路上翻。', 43, '2026-11-06 19:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (285, 7, NULL, 2, 5, '《百年孤独》是那种读完之后会安静很久的书，让我舍不得读完。', 16, '2026-12-13 08:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (286, 11, NULL, 3, 4, '视角不大但写得很深，中间几章略啰嗦，但整体很值得。', 39, '2026-11-28 11:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (287, 12, NULL, 3, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 12, '2026-11-25 12:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (288, 2, NULL, 3, 5, '很久没有遇到这么诚实的文字了，三体推荐给每一个人。', 19, '2026-11-22 13:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (289, 3, NULL, 3, 5, '《三体》是那种读完之后会安静很久的书，让我舍不得读完。', 26, '2026-11-19 14:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (290, 4, NULL, 3, 5, '一口气读到凌晨，很多句子想抄下来。', 33, '2026-11-16 15:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (291, 5, NULL, 3, 3, '信息量够，文笔普通，读完印象不深。', 28, '2026-11-13 16:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (292, 6, NULL, 3, 5, '读之前以为是任务，读之后变成了享受，把很难讲的东西讲得特别诚实。', 47, '2026-11-10 17:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (293, 7, NULL, 3, 5, '合上书的那一刻有点失落，三体推荐给每一个人。', 54, '2026-11-07 18:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (294, 8, NULL, 3, 4, '视角不大但写得很深，不是完美的书，但确实是好书。', 3, '2026-11-04 19:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (295, 9, NULL, 3, 5, '《三体》是那种读完之后会安静很久的书，很多句子想抄下来。', 22, '2026-12-11 08:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (296, 10, NULL, 3, 4, '读起来很顺，作者的分寸感很好，适合慢慢看。', 17, '2026-12-08 09:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (297, 11, NULL, 3, 5, '文字干净有力量，把很难讲的东西讲得特别诚实。', 36, '2026-12-05 10:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (298, 3, NULL, 4, 5, '合上书的那一刻有点失落，追风筝的人推荐给每一个人。', 18, '2026-11-23 12:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (299, 4, NULL, 4, 4, '读起来很顺，作者的分寸感很好，中间几章略啰嗦，但整体很值得。', 13, '2026-11-20 13:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (300, 5, NULL, 4, 5, '《追风筝的人》是那种读完之后会安静很久的书，很多句子想抄下来。', 32, '2026-11-17 14:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (301, 6, NULL, 4, 5, '一口气读到凌晨，值得反复重读。', 39, '2026-11-14 15:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (302, 7, NULL, 4, 4, '结构扎实，观点清晰，中间几章略啰嗦，但整体很值得。', 34, '2026-11-11 16:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (303, 8, NULL, 4, 5, '读之前以为是任务，读之后变成了享受，追风筝的人推荐给每一个人。', 53, '2026-11-08 17:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (304, 9, NULL, 4, 4, '有些段落特别打动我，不是完美的书，但确实是好书。', 2, '2026-11-05 18:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (305, 10, NULL, 4, 5, '很久没有遇到这么诚实的文字了，很多句子想抄下来。', 21, '2026-12-12 19:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (306, 11, NULL, 4, 3, '中规中矩，该讲的都讲了，深度上差了一口气。', 16, '2026-12-09 08:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (307, 6, NULL, 5, 4, '读起来很顺，作者的分寸感很好，适合慢慢看。', 19, '2026-11-18 13:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (308, 7, NULL, 5, 5, '《解忧杂货店》是那种读完之后会安静很久的书，值得反复重读。', 38, '2026-11-15 14:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (309, 8, NULL, 5, 4, '视角不大但写得很深，中间几章略啰嗦，但整体很值得。', 33, '2026-11-12 15:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (310, 9, NULL, 5, 5, '文字干净有力量，解忧杂货店推荐给每一个人。', 52, '2026-11-09 16:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (311, 10, NULL, 5, 4, '读起来很顺，作者的分寸感很好，不是完美的书，但确实是好书。', 1, '2026-11-06 17:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (312, 11, NULL, 5, 3, '题材不错，展开一般，读完印象不深。', 8, '2026-12-13 18:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (313, 12, NULL, 5, 2, '前半本还行，后面越来越散，最后几十页基本是跳着看的。', 15, '2026-12-10 19:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (314, 2, NULL, 5, 5, '《解忧杂货店》是那种读完之后会安静很久的书，把很难讲的东西讲得特别诚实。', 34, '2026-12-07 08:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (315, 3, NULL, 5, 1, '和宣传的完全不是一回事，翻了几十页就放下了。', 29, '2026-12-04 09:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (316, 4, NULL, 5, 3, '信息量够，文笔普通，读完印象不深。', 36, '2026-12-01 10:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (317, 9, NULL, 6, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 32, '2026-11-13 14:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (318, 10, NULL, 6, 5, '一口气读到凌晨，白夜行推荐给每一个人。', 51, '2026-11-10 15:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (319, 11, NULL, 6, 5, '文字干净有力量，让我舍不得读完。', 12, '2026-11-07 16:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (320, 12, NULL, 6, 5, '读之前以为是任务，读之后变成了享受，很多句子想抄下来。', 19, '2026-11-04 17:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (321, 2, NULL, 6, 4, '有些段落特别打动我，适合慢慢看。', 14, '2026-12-11 18:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (322, 3, NULL, 6, 5, '很久没有遇到这么诚实的文字了，把很难讲的东西讲得特别诚实。', 33, '2026-12-08 19:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (323, 4, NULL, 6, 4, '结构扎实，观点清晰，中间几章略啰嗦，但整体很值得。', 28, '2026-12-05 08:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (324, 5, NULL, 6, 3, '题材不错，展开一般，读完印象不深。', 35, '2026-12-02 09:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (325, 6, NULL, 6, 5, '文字干净有力量，很多句子想抄下来。', 54, '2026-11-29 10:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (326, 7, NULL, 6, 5, '读之前以为是任务，读之后变成了享受，值得反复重读。', 15, '2026-11-26 11:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (327, 8, NULL, 6, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 22, '2026-11-23 12:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (328, 12, NULL, 7, 5, '一口气读到凌晨，让我舍不得读完。', 57, '2026-11-08 15:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (329, 2, NULL, 7, 5, '文字干净有力量，很多句子想抄下来。', 18, '2026-11-05 16:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (330, 3, NULL, 7, 5, '读之前以为是任务，读之后变成了享受，值得反复重读。', 25, '2026-12-12 17:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (331, 4, NULL, 7, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 32, '2026-12-09 18:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (332, 5, NULL, 7, 5, '很久没有遇到这么诚实的文字了，平凡的世界推荐给每一个人。', 39, '2026-12-06 19:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (333, 6, NULL, 7, 4, '结构扎实，观点清晰，适合慢慢看。', 34, '2026-12-03 08:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (334, 7, NULL, 7, 4, '读起来很顺，作者的分寸感很好，不是完美的书，但确实是好书。', 41, '2026-11-30 09:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (335, 8, NULL, 7, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 2, '2026-11-27 10:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (336, 9, NULL, 7, 5, '读之前以为是任务，读之后变成了享受，把很难讲的东西讲得特别诚实。', 21, '2026-11-24 11:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (337, 10, NULL, 7, 5, '合上书的那一刻有点失落，平凡的世界推荐给每一个人。', 28, '2026-11-21 12:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (338, 11, NULL, 7, 3, '信息量够，文笔普通，该讲的都讲了，深度上差了一口气。', 23, '2026-11-18 13:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (339, 12, NULL, 7, 5, '《平凡的世界》是那种读完之后会安静很久的书，很多句子想抄下来。', 42, '2026-11-15 14:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (340, 4, NULL, 8, 5, '文字干净有力量，值得反复重读。', 24, '2026-12-13 16:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (341, 5, NULL, 8, 5, '读之前以为是任务，读之后变成了享受，把很难讲的东西讲得特别诚实。', 31, '2026-12-10 17:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (342, 6, NULL, 8, 3, '题材不错，展开一般，读完记住的不多。', 26, '2026-12-07 18:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (343, 7, NULL, 8, 4, '视角不大但写得很深，适合慢慢看。', 33, '2026-12-04 19:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (344, 8, NULL, 8, 5, '《围城》是那种读完之后会安静很久的书，很多句子想抄下来。', 52, '2026-12-01 08:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (345, 9, NULL, 8, 5, '一口气读到凌晨，值得反复重读。', 13, '2026-11-28 09:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (346, 10, NULL, 8, 4, '有些段落特别打动我，适合慢慢看。', 8, '2026-11-25 10:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (347, 11, NULL, 8, 5, '读之前以为是任务，读之后变成了享受，围城推荐给每一个人。', 27, '2026-11-22 11:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (348, 12, NULL, 8, 5, '合上书的那一刻有点失落，让我舍不得读完。', 34, '2026-11-19 12:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (349, 7, NULL, 9, 4, '读起来很顺，作者的分寸感很好，中间几章略啰嗦，但整体很值得。', 25, '2026-12-08 17:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (350, 8, NULL, 9, 4, '有些段落特别打动我，适合慢慢看。', 32, '2026-12-05 18:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (351, 9, NULL, 9, 5, '很久没有遇到这么诚实的文字了，很多句子想抄下来。', 51, '2026-12-02 19:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (352, 10, NULL, 9, 5, '《小王子》是那种读完之后会安静很久的书，值得反复重读。', 12, '2026-11-29 08:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (353, 11, NULL, 9, 5, '一口气读到凌晨，把很难讲的东西讲得特别诚实。', 19, '2026-11-26 09:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (354, 12, NULL, 9, 5, '文字干净有力量，小王子推荐给每一个人。', 26, '2026-11-23 10:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (355, 2, NULL, 9, 5, '读之前以为是任务，读之后变成了享受，让我舍不得读完。', 33, '2026-11-20 11:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (356, 3, NULL, 9, 4, '结构扎实，观点清晰，适合慢慢看。', 28, '2026-11-17 12:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (357, 4, NULL, 9, 3, '信息量够，文笔普通，读完记住的不多。', 35, '2026-11-14 13:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (358, 5, NULL, 9, 5, '《小王子》是那种读完之后会安静很久的书，把很难讲的东西讲得特别诚实。', 54, '2026-11-11 14:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (359, 10, NULL, 10, 5, '合上书的那一刻有点失落，很多句子想抄下来。', 50, '2026-12-03 18:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (360, 11, NULL, 10, 5, '很久没有遇到这么诚实的文字了，值得反复重读。', 57, '2026-11-30 19:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (361, 12, NULL, 10, 5, '《人类简史》是那种读完之后会安静很久的书，把很难讲的东西讲得特别诚实。', 18, '2026-11-27 08:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (362, 2, NULL, 10, 5, '一口气读到凌晨，人类简史推荐给每一个人。', 25, '2026-11-24 09:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (363, 3, NULL, 10, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 20, '2026-11-21 10:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (364, 4, NULL, 10, 4, '视角不大但写得很深，适合慢慢看。', 27, '2026-11-18 11:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (365, 5, NULL, 10, 5, '合上书的那一刻有点失落，值得反复重读。', 46, '2026-11-15 12:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (366, 6, NULL, 10, 5, '很久没有遇到这么诚实的文字了，把很难讲的东西讲得特别诚实。', 53, '2026-11-12 13:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (367, 7, NULL, 10, 4, '有些段落特别打动我，适合慢慢看。', 2, '2026-11-09 14:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (368, 8, NULL, 10, 5, '一口气读到凌晨，让我舍不得读完。', 21, '2026-11-06 15:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (369, 9, NULL, 10, 3, '信息量够，文笔普通，读完记住的不多。', 16, '2026-12-13 16:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (370, 2, NULL, 11, 3, '信息量够，文笔普通，读完记住的不多。', 5, '2026-11-28 19:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (371, 3, NULL, 11, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 12, '2026-11-25 08:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (372, 4, NULL, 11, 5, '一口气读到凌晨，让我舍不得读完。', 31, '2026-11-22 09:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (373, 5, NULL, 11, 5, '文字干净有力量，很多句子想抄下来。', 38, '2026-11-19 10:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (374, 6, NULL, 11, 3, '中规中矩，读完记住的不多。', 33, '2026-11-16 11:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (375, 7, NULL, 11, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 52, '2026-11-13 12:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (376, 8, NULL, 11, 5, '很久没有遇到这么诚实的文字了，万历十五年推荐给每一个人。', 13, '2026-11-10 13:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (377, 9, NULL, 11, 4, '有些段落特别打动我，不是完美的书，但确实是好书。', 8, '2026-11-07 14:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (378, 10, NULL, 11, 4, '视角不大但写得很深，中间几章略啰嗦，但整体很值得。', 15, '2026-11-04 15:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (379, 11, NULL, 11, 5, '文字干净有力量，值得反复重读。', 34, '2026-12-11 16:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (380, 12, NULL, 11, 5, '读之前以为是任务，读之后变成了享受，把很难讲的东西讲得特别诚实。', 41, '2026-12-08 17:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (381, 2, NULL, 11, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 36, '2026-12-05 18:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (382, 5, NULL, 12, 5, '《月亮与六便士》是那种读完之后会安静很久的书，让我舍不得读完。', 30, '2026-11-23 08:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (383, 6, NULL, 12, 5, '一口气读到凌晨，很多句子想抄下来。', 37, '2026-11-20 09:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (384, 7, NULL, 12, 5, '文字干净有力量，值得反复重读。', 44, '2026-11-17 10:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (385, 8, NULL, 12, 4, '视角不大但写得很深，中间几章略啰嗦，但整体很值得。', 39, '2026-11-14 11:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (386, 9, NULL, 12, 5, '合上书的那一刻有点失落，月亮与六便士推荐给每一个人。', 12, '2026-11-11 12:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (387, 10, NULL, 12, 5, '很久没有遇到这么诚实的文字了，让我舍不得读完。', 19, '2026-11-08 13:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (388, 11, NULL, 12, 5, '《月亮与六便士》是那种读完之后会安静很久的书，很多句子想抄下来。', 26, '2026-11-05 14:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (389, 12, NULL, 12, 3, '题材不错，展开一般，读完印象不深。', 21, '2026-12-12 15:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (390, 2, NULL, 12, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 28, '2026-12-09 16:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (391, 8, NULL, 13, 4, '读起来很顺，作者的分寸感很好，不是完美的书，但确实是好书。', 31, '2026-11-18 09:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (392, 9, NULL, 13, 5, '文字干净有力量，把很难讲的东西讲得特别诚实。', 50, '2026-11-15 10:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (393, 10, NULL, 13, 5, '读之前以为是任务，读之后变成了享受，局外人推荐给每一个人。', 57, '2026-11-12 11:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (394, 11, NULL, 13, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 6, '2026-11-09 12:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (395, 12, NULL, 13, 5, '很久没有遇到这么诚实的文字了，很多句子想抄下来。', 25, '2026-11-06 13:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (396, 2, NULL, 13, 3, '中规中矩，读完印象不深。', 20, '2026-12-13 14:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (397, 3, NULL, 13, 4, '视角不大但写得很深，不是完美的书，但确实是好书。', 27, '2026-12-10 15:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (398, 4, NULL, 13, 5, '文字干净有力量，局外人推荐给每一个人。', 46, '2026-12-07 16:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (399, 5, NULL, 13, 5, '读之前以为是任务，读之后变成了享受，让我舍不得读完。', 53, '2026-12-04 17:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (400, 6, NULL, 13, 5, '合上书的那一刻有点失落，很多句子想抄下来。', 14, '2026-12-01 18:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (401, 11, NULL, 14, 5, '文字干净有力量，挪威的森林推荐给每一个人。', 56, '2026-11-13 10:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (402, 12, NULL, 14, 3, '中规中矩，适合通勤路上翻。', 5, '2026-11-10 11:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (403, 2, NULL, 14, 4, '结构扎实，观点清晰，中间几章略啰嗦，但整体很值得。', 12, '2026-11-07 12:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (404, 3, NULL, 14, 5, '很久没有遇到这么诚实的文字了，值得反复重读。', 31, '2026-11-04 13:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (405, 4, NULL, 14, 2, '期待太高，读下来有点失望，可能是我没读懂。', 26, '2026-12-11 14:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (406, 5, NULL, 14, 5, '一口气读到凌晨，挪威的森林推荐给每一个人。', 45, '2026-12-08 15:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (407, 6, NULL, 14, 5, '文字干净有力量，让我舍不得读完。', 52, '2026-12-05 16:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (408, 7, NULL, 14, 3, '中规中矩，读完印象不深。', 1, '2026-12-02 17:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (409, 8, NULL, 14, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 8, '2026-11-29 18:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (410, 9, NULL, 14, 3, '信息量够，文笔普通，适合通勤路上翻。', 15, '2026-11-26 19:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (411, 10, NULL, 14, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 22, '2026-11-23 08:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (412, 3, NULL, 15, 3, '中规中矩，读完记住的不多。', 11, '2026-11-08 11:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (413, 4, NULL, 15, 4, '结构扎实，观点清晰，适合慢慢看。', 18, '2026-11-05 12:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (414, 5, NULL, 15, 5, '很久没有遇到这么诚实的文字了，把很难讲的东西讲得特别诚实。', 37, '2026-12-12 13:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (415, 6, NULL, 15, 4, '有些段落特别打动我，中间几章略啰嗦，但整体很值得。', 32, '2026-12-09 14:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (416, 7, NULL, 15, 5, '一口气读到凌晨，让我舍不得读完。', 51, '2026-12-06 15:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (417, 8, NULL, 15, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 0, '2026-12-03 16:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (418, 9, NULL, 15, 4, '读起来很顺，作者的分寸感很好，中间几章略啰嗦，但整体很值得。', 7, '2026-11-30 17:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (419, 10, NULL, 15, 3, '题材不错，展开一般，适合通勤路上翻。', 14, '2026-11-27 18:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (420, 11, NULL, 15, 5, '很久没有遇到这么诚实的文字了，撒哈拉的故事推荐给每一个人。', 33, '2026-11-24 19:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (421, 12, NULL, 15, 5, '《撒哈拉的故事》是那种读完之后会安静很久的书，让我舍不得读完。', 40, '2026-11-21 08:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (422, 2, NULL, 15, 5, '一口气读到凌晨，很多句子想抄下来。', 47, '2026-11-18 09:10:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (423, 3, NULL, 15, 5, '文字干净有力量，值得反复重读。', 54, '2026-11-15 10:17:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (424, 6, NULL, 16, 5, '合上书的那一刻有点失落，把很难讲的东西讲得特别诚实。', 36, '2026-12-13 12:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (425, 7, NULL, 16, 5, '很久没有遇到这么诚实的文字了，红楼梦推荐给每一个人。', 43, '2026-12-10 13:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (426, 8, NULL, 16, 5, '《红楼梦》是那种读完之后会安静很久的书，让我舍不得读完。', 50, '2026-12-07 14:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (427, 9, NULL, 16, 5, '一口气读到凌晨，很多句子想抄下来。', 57, '2026-12-04 15:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (428, 10, NULL, 16, 5, '文字干净有力量，值得反复重读。', 18, '2026-12-01 16:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (429, 11, NULL, 16, 4, '读起来很顺，作者的分寸感很好，适合慢慢看。', 13, '2026-11-28 17:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (430, 12, NULL, 16, 5, '合上书的那一刻有点失落，红楼梦推荐给每一个人。', 32, '2026-11-25 18:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (431, 2, NULL, 16, 5, '很久没有遇到这么诚实的文字了，让我舍不得读完。', 39, '2026-11-22 19:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (432, 3, NULL, 16, 5, '《红楼梦》是那种读完之后会安静很久的书，很多句子想抄下来。', 46, '2026-11-19 08:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (433, 9, NULL, 17, 5, '很久没有遇到这么诚实的文字了，让我舍不得读完。', 49, '2026-12-08 13:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (434, 10, NULL, 17, 4, '有些段落特别打动我，不是完美的书，但确实是好书。', 44, '2026-12-05 14:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (435, 11, NULL, 17, 5, '一口气读到凌晨，值得反复重读。', 17, '2026-12-02 15:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (436, 12, NULL, 17, 5, '文字干净有力量，把很难讲的东西讲得特别诚实。', 24, '2026-11-29 16:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (437, 2, NULL, 17, 4, '读起来很顺，作者的分寸感很好，不是完美的书，但确实是好书。', 19, '2026-11-26 17:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (438, 3, NULL, 17, 5, '合上书的那一刻有点失落，让我舍不得读完。', 38, '2026-11-23 18:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (439, 4, NULL, 17, 5, '很久没有遇到这么诚实的文字了，很多句子想抄下来。', 45, '2026-11-20 19:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (440, 5, NULL, 17, 5, '《乡土中国》是那种读完之后会安静很久的书，值得反复重读。', 52, '2026-11-17 08:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (441, 6, NULL, 17, 4, '读起来很顺，作者的分寸感很好，中间几章略啰嗦，但整体很值得。', 1, '2026-11-14 09:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (442, 7, NULL, 17, 3, '信息量够，文笔普通，读完印象不深。', 8, '2026-11-11 10:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (443, 12, NULL, 18, 5, '《沉默的大多数》是那种读完之后会安静很久的书，值得反复重读。', 16, '2026-12-03 14:00:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (444, 2, NULL, 18, 5, '一口气读到凌晨，把很难讲的东西讲得特别诚实。', 23, '2026-11-30 15:07:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (445, 3, NULL, 18, 4, '结构扎实，观点清晰，不是完美的书，但确实是好书。', 18, '2026-11-27 16:14:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (446, 4, NULL, 18, 5, '读之前以为是任务，读之后变成了享受，让我舍不得读完。', 37, '2026-11-24 17:21:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (447, 5, NULL, 18, 3, '题材不错，展开一般，该讲的都讲了，深度上差了一口气。', 32, '2026-11-21 18:28:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (448, 6, NULL, 18, 5, '很久没有遇到这么诚实的文字了，值得反复重读。', 51, '2026-11-18 19:35:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (449, 7, NULL, 18, 5, '《沉默的大多数》是那种读完之后会安静很久的书，把很难讲的东西讲得特别诚实。', 12, '2026-11-15 08:42:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (450, 8, NULL, 18, 4, '读起来很顺，作者的分寸感很好，适合慢慢看。', 7, '2026-11-12 09:49:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (451, 9, NULL, 18, 5, '文字干净有力量，让我舍不得读完。', 26, '2026-11-09 10:56:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (452, 10, NULL, 18, 5, '读之前以为是任务，读之后变成了享受，很多句子想抄下来。', 33, '2026-11-06 11:03:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, useful_count, created_at) VALUES (453, 11, NULL, 18, 4, '结构扎实，观点清晰，适合慢慢看。', 28, '2026-12-13 12:10:00');
-- zhao_reviews：共 453 条测试数据

-- ---------- 表：zhao_review_useful ----------
DROP TABLE IF EXISTS zhao_review_useful;
CREATE TABLE zhao_review_useful (
  useful_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  review_id  INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,
  created_at TEXT    NOT NULL,
  FOREIGN KEY (review_id) REFERENCES zhao_reviews (review_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE
);

-- zhao_review_useful：无数据

-- ---------- 表：zhao_marks ----------
DROP TABLE IF EXISTS zhao_marks;
CREATE TABLE zhao_marks (
  mark_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  item_type  TEXT    NOT NULL,
  item_id    INTEGER NOT NULL,
  status     TEXT    NOT NULL,
  created_at TEXT    NOT NULL,
  updated_at TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE
);

INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (1, 2, 'movie', 1, 'done', '2026-12-05 10:20:00', '2026-12-05 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (2, 2, 'movie', 8, 'done', '2026-12-07 10:20:00', '2026-12-07 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (3, 2, 'movie', 21, 'wish', '2026-12-12 10:20:00', '2026-12-12 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (4, 2, 'book', 3, 'doing', '2026-12-10 10:20:00', '2026-12-13 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (5, 3, 'book', 1, 'done', '2026-12-06 10:20:00', '2026-12-06 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (6, 3, 'book', 16, 'done', '2026-12-08 10:20:00', '2026-12-08 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (7, 3, 'book', 7, 'wish', '2026-12-11 10:20:00', '2026-12-11 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (8, 3, 'movie', 2, 'done', '2026-12-09 10:20:00', '2026-12-09 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (9, 4, 'movie', 6, 'done', '2026-12-08 10:20:00', '2026-12-08 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (10, 4, 'movie', 12, 'done', '2026-12-10 10:20:00', '2026-12-10 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (11, 4, 'movie', 9, 'doing', '2026-12-13 10:20:00', '2026-12-14 10:20:00');
INSERT INTO zhao_marks (mark_id, user_id, item_type, item_id, status, created_at, updated_at) VALUES (12, 4, 'book', 9, 'wish', '2026-12-12 10:20:00', '2026-12-12 10:20:00');
-- zhao_marks：共 12 条测试数据

-- ---------- 表：zhao_favorites ----------
DROP TABLE IF EXISTS zhao_favorites;
CREATE TABLE zhao_favorites (
  fav_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  movie_id   INTEGER,
  book_id    INTEGER,
  created_at TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES zhao_movies (movie_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES zhao_books (book_id) ON DELETE CASCADE
);

INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (1, 2, 1, NULL, '2026-12-08 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (2, 2, 8, NULL, '2026-12-09 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (3, 2, NULL, 3, '2026-12-10 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (4, 3, NULL, 1, '2026-12-09 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (5, 3, NULL, 16, '2026-12-11 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (6, 3, 2, NULL, '2026-12-12 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (7, 4, 6, NULL, '2026-12-12 10:20:00');
INSERT INTO zhao_favorites (fav_id, user_id, movie_id, book_id, created_at) VALUES (8, 4, 12, NULL, '2026-12-13 10:20:00');
-- zhao_favorites：共 8 条测试数据

-- ---------- 表：zhao_kb_files ----------
DROP TABLE IF EXISTS zhao_kb_files;
CREATE TABLE zhao_kb_files (
  file_id     INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name   TEXT    NOT NULL,
  file_type   TEXT    NOT NULL,
  file_size   INTEGER NOT NULL DEFAULT 0,
  chunk_count INTEGER NOT NULL DEFAULT 0,
  char_count  INTEGER NOT NULL DEFAULT 0,
  source      TEXT    NOT NULL DEFAULT 'upload',
  created_at  TEXT    NOT NULL
);

INSERT INTO zhao_kb_files (file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (1, '豆瓣模仿站使用指南.txt', 'txt', 3896, 8, 1698, 'preset', '2026-12-14 23:35:50');
INSERT INTO zhao_kb_files (file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (2, '常见问题FAQ.md', 'md', 3357, 6, 1329, 'preset', '2026-12-14 23:35:50');
INSERT INTO zhao_kb_files (file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (3, '答辩部署说明.docx', 'docx', 711, 1, 226, 'upload', '2026-12-14 23:36:00');
INSERT INTO zhao_kb_files (file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (4, '项目答辩幻灯片.pptx', 'pptx', 1341, 1, 184, 'upload', '2026-12-14 23:36:00');
INSERT INTO zhao_kb_files (file_id, file_name, file_type, file_size, chunk_count, char_count, source, created_at) VALUES (5, '答辩注意事项.txt', 'txt', 211, 1, 77, 'upload', '2026-12-14 23:36:00');
-- zhao_kb_files：共 5 条测试数据

-- ---------- 表：zhao_kb_chunks ----------
DROP TABLE IF EXISTS zhao_kb_chunks;
CREATE TABLE zhao_kb_chunks (
  chunk_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id     INTEGER NOT NULL,
  chunk_index INTEGER NOT NULL,
  content     TEXT    NOT NULL,
  char_count  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL,
  FOREIGN KEY (file_id) REFERENCES zhao_kb_files (file_id) ON DELETE CASCADE
);

INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (1, 1, 1, '豆瓣 PC 端模仿站 · 使用指南一、项目简介本项目是《高级网页设计I》三级项目作品，项目名称「豆瓣 PC 端模仿与制作」，作者赵国庆，学号 24002120201。项目以豆瓣 PC 端为参照对象，使用原生 HTML、CSS、JavaScript 编写前端，后端使用 Node.js + Express + SQLite，不引入 Vue、React、jQuery、Bootstrap 等任何第三方框架或 CDN 资源。二、页面结构全站共 18 个页面。', 226, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (2, 1, 2, 'strap 等任何第三方框架或 CDN 资源。二、页面结构全站共 18 个页面。前台 14 个：首页 index.html、电影列表 movie.html、电影详情 movie-detail.html、图书列表 book.html、图书详情 book-detail.html、音乐频道 music.html、同城频道 city.html、小组频道 group.html、搜索页 search.html、登录 login.html、注册 register.html、个人中心 profile.html、AI 助手与知识库 ai.html、关于 about.html。', 282, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (3, 1, 3, 'le.html、AI 助手与知识库 ai.html、关于 about.html。后台 4 个：数据仪表盘 admin/dashboard.html、电影管理 admin/movie-manage.html、图书管理 admin/book-manage.html、用户管理 admin/user-manage.html。首页底部「项目页面导航」可以直达每一个页面。三、账号与登录点击右上角「登录 / 注册」进入账号页。注册要求用户名以字母开头，长度 4 到 16 位，密码必须同时包含字母和数字；', 247, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (4, 1, 4, '。注册要求用户名以字母开头，长度 4 到 16 位，密码必须同时包含字母和数字；登录需要输入 4 位图形验证码，验证码 120 秒内有效，点击图片可以刷新。登录成功后 token 保存在浏览器 localStorage，默认有效期 2 小时，过期后访问需要登录的页面会自动跳回登录页。四、收藏与观看标记在电影或图书详情页，登录后点击「加入收藏」即可收藏条目，个人中心「我的收藏」可以统一查看和取消。详情页收藏按钮下方有想看、在看、看过三个状态按钮，图书为想读、在读、读过，点击即可标记，再点一次取消标记。', 252, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (5, 1, 5, '在看、看过三个状态按钮，图书为想读、在读、读过，点击即可标记，再点一次取消标记。未登录点击这些按钮会提示先登录。五、短评与评分详情页可以写短评：选择 1 到 5 星并填写不少于 5 个字即可提交。每条短评右上角显示发表时间，下方有「有用」按钮，同一用户对同一条短评只能点一次。详情页「评分分布」按 5 星到 1 星统计人数与占比，数据由短评表实时计算，不是写死的静态图片。六、频道内容顶部导航有读书、电影、音乐、同城、小组五个频道。音乐频道是按电影评分排序的影视原声榜；同城频道是线下观影会与读书会，可以按城市筛选；', 258, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (6, 1, 6, '频道是按电影评分排序的影视原声榜；同城频道是线下观影会与读书会，可以按城市筛选；小组频道是讨论小组与最新话题；搜索页支持按关键词搜索电影和图书，并对关键词做高亮标记。七、后台管理管理员登录后，右上角用户菜单会出现「后台管理」入口。后台包含数据仪表盘和电影、图书、用户三个管理模块，均支持新增、编辑、删除、搜索与分页，仪表盘图表由统计接口的真实数据驱动。未登录或非管理员访问后台接口会返回 401 并被前端拦截。八、技术说明', 211, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (7, 1, 7, '数据驱动。未登录或非管理员访问后台接口会返回 401 并被前端拦截。八、技术说明后端所有接口以 /api 为前缀，端口 3000，统一返回 { code, message, data } 结构，code 为 0 表示成功，非 0 表示失败。前端所有请求由 js/zhao_common.js 的 zhaoRequest 统一封装，自动携带 token 并统一处理 401 与错误提示。数据库为 SQLite，共 9 张表：用户、电影、图书、短评、短评有用、观看标记、收藏、知识库文件、知识库片段。九、AI 助手与知识库', 259, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (8, 1, 8, '、短评、短评有用、观看标记、收藏、知识库文件、知识库片段。九、AI 助手与知识库全站右下角有 AI 智能客服挂件，可以询问高分电影、图书与使用问题。ai.html 提供完整的 AI 对话页面，支持多轮对话、模型切换、快捷提问；右侧知识库面板支持上传 docx、pptx、txt、md 文件，系统会解析正文、切块入库，提问时先检索知识库片段再交给大模型组织回答。浏览器控制台会打印发送给大模型的数据和接收到的数据，便于课程演示与检查。', 216, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (9, 2, 1, '# 豆瓣模仿站 · 常见问题 FAQ## 账号相关**问：注册时提示用户名不合法怎么办？**答：用户名必须以字母开头，只能包含字母、数字和下划线，长度 4 到 16 位。密码必须同时包含字母与数字，长度不少于 6 位。**问：登录验证码看不清？**答：点击验证码图片即可刷新，验证码 4 位，120 秒内有效，超时后需要刷新重新输入。**问：登录状态为什么会失效？**答：登录 token 默认有效期 2 小时，过期后访问个人中心、后台等需要登录的页面会自动跳转到登录页，重新登录即可。## 收藏与标记', 251, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (10, 2, 2, '个人中心、后台等需要登录的页面会自动跳转到登录页，重新登录即可。## 收藏与标记**问：怎样收藏一部电影？**答：登录后进入电影详情页，点击封面右侧的「加入收藏」按钮。收藏成功后在个人中心「我的收藏」列表可以看到，也可以在那里取消收藏。**问：想看、在看、看过有什么区别？**答：这是三种观看状态标记，互斥保存，点击其中一个会把状态改成它，再点一次取消标记。图书详情页对应的是想读、在读、读过。## 短评与评分**问：短评有字数要求吗？**答：有。', 224, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (11, 2, 3, '对应的是想读、在读、读过。## 短评与评分**问：短评有字数要求吗？**答：有。评分需要选择 1 到 5 星，短评正文不少于 5 个字，提交后立即出现在详情页短评区，并参与评分分布的统计。**问：评分分布是怎么算的？**答：评分分布按 5 星到 1 星分别统计短评条数与占比，数据由短评表实时聚合，新增或删除短评后分布会立刻变化。**问：「有用」按钮可以重复点吗？**答：不可以。同一用户对同一条短评只能点一次有用，重复点击不会重复计数。## 页面与导航**问：全站一共有多少个页面？**', 244, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (12, 2, 4, '次有用，重复点击不会重复计数。## 页面与导航**问：全站一共有多少个页面？**答：共 18 个页面，前台 14 个、后台 4 个。首页底部的「项目页面导航」以卡片形式列出全部页面入口，点击即可直达。**问：详情页地址里的 id 是什么？**答：详情页通过 URL 查询参数传参，例如 movie-detail.html?id=3 表示电影主键为 3 的条目，页面加载后调用接口按 id 查询数据。## 后台管理**问：为什么看不到「后台管理」入口？**答：只有角色为管理员（admin）的账号登录后才会显示入口。', 257, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (13, 2, 5, '后台管理」入口？**答：只有角色为管理员（admin）的账号登录后才会显示入口。普通用户只能访问前台页面。**问：后台能改哪些内容？**答：后台可以管理电影、图书、用户三类数据，都支持新增、编辑、删除、关键词搜索与分页；仪表盘展示条目数量、评分分布等统计图表。## AI 助手与知识库**问：AI 助手在没有密钥时还能用吗？**答：可以。未配置大模型密钥或调用失败时，系统会自动降级为「站内检索问答」，通过真实 SQL 查询电影、图书、短评数据来组织回答，内容依然与站内数据一致。**问：知识库支持哪些文件格式？**', 258, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (14, 2, 6, '短评数据来组织回答，内容依然与站内数据一致。**问：知识库支持哪些文件格式？**答：支持 docx、pptx、txt、md。旧版 .doc 与 .ppt 是二进制格式，需要在 Office 中另存为 docx 或 pptx；PDF 需要先转成 txt 或 docx 再上传。**问：知识库问答是怎么工作的？**答：上传文件后系统会解析正文并按段落切块入库。提问时先把问题拆成关键词，在全部片段中打分排序取前 3 条，拼成上下文交给大模型回答，并在回答下方列出引用的知识库片段。', 238, '2026-12-14 23:35:50');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (15, 3, 1, '赵国庆的项目部署说明一、运行环境：Node.js 24 以上，使用 node backend/server.js 启动，端口 3000。二、部署方式：本项目已发布到 Netlify 静态托管，使用 data 目录的 JSON 演示数据；腾讯云部署使用 Express 托管全部页面与接口。三、知识库文件支持 docx、pptx、txt、md 四种格式，上传后会自动切块入库。四、常见故障：端口被占用时先结束旧的 node 进程，再重新启动服务。', 222, '2026-12-14 23:36:00');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (16, 4, 1, '【第 1 页】 第一页：项目概况项目名称豆瓣 PC 端模仿与制作，作者赵国庆，学号 24002120201。【第 2 页】 第二页：技术选型前端原生 HTML CSS JavaScript，后端 Node.js 与 Express，数据库 SQLite。【第 3 页】 第三页：答辩要点强调评分项里的动画、扩展技术与创新性，现场演示 AI 客服与知识库问答。', 179, '2026-12-14 23:36:00');
INSERT INTO zhao_kb_chunks (chunk_id, file_id, chunk_index, content, char_count, created_at) VALUES (17, 5, 1, '答辩注意事项演示前先启动后端服务，确认端口 3000 可以访问。演示顺序：首页动画、电影与图书列表、详情页短评与剧照、后台图表、AI 客服与知识库问答。', 76, '2026-12-14 23:36:00');
-- zhao_kb_chunks：共 17 条测试数据

-- ---------- 索引 ----------
CREATE INDEX idx_books_title    ON zhao_books (title);
CREATE UNIQUE INDEX idx_fav_user_book  ON zhao_favorites (user_id, book_id);
CREATE UNIQUE INDEX idx_fav_user_movie ON zhao_favorites (user_id, movie_id);
CREATE INDEX idx_kb_chunks_file ON zhao_kb_chunks (file_id);
CREATE INDEX idx_mark_item ON zhao_marks (item_type, item_id);
CREATE UNIQUE INDEX idx_mark_user_item ON zhao_marks (user_id, item_type, item_id);
CREATE INDEX idx_movies_genres  ON zhao_movies (genres);
CREATE INDEX idx_movies_title   ON zhao_movies (title);
CREATE INDEX idx_reviews_book   ON zhao_reviews (book_id);
CREATE INDEX idx_reviews_movie  ON zhao_reviews (movie_id);
CREATE UNIQUE INDEX idx_useful_review_user ON zhao_review_useful (review_id, user_id);

COMMIT;
