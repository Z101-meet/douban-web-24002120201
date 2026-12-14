-- =============================================================
-- 《高级网页设计I》三级项目 —— 豆瓣 PC 端模仿与制作
-- 姓名：赵国庆    学号：24002120201    班级：计算机24001
-- 导出时间：2026-12-14 05:59:17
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

INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (1, 'admin', 'scrypt$e67d53baf28685d94982dc38e0a0e95d$6de94237363302b842c045729429ee49f17a13f783b933b4ce73211fecd08c93d479bd203cef327ba9243a58c5ec490900bdef02c4374e45be861198a8f04670', '管理员·赵国庆', 'admin@douban-demo.cn', '13800000001', 'images/avatar/avatar-default.svg', 'admin', 1, '2026-11-14 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (2, 'zhaomovie', 'scrypt$367fbd1b20fbf0715f86692e16f22e44$1ebc8f19a6a2104fbddda442fe99144dac754c8a2ad74034b977b6e54e99a0f2f4178ff58c7b976a403f040e582637d5ed8a826550def13300db8a66889bcb86', '光影捕手', 'movie@douban-demo.cn', '13800000002', 'images/avatar/avatar-02.svg', 'user', 1, '2026-12-08 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (3, 'zhaobook', 'scrypt$8b080da0316f18bc94aedb5dadc83aa0$69de68c132df78e4c6fe9427bd92a34d4f7ec6e02acf17ef80fa63d23a0a3a29141dfa9d1a7b64a2aefab2cd82f974cd0770b9c7c4499f651926602b37d7b26d', '深夜书虫', 'book@douban-demo.cn', '13800000003', 'images/avatar/avatar-03.svg', 'user', 1, '2026-12-10 10:20:00');
INSERT INTO zhao_users (user_id, username, password, nickname, email, phone, avatar, role, status, created_at) VALUES (4, 'zhaofilm', 'scrypt$e3793f6f96608a525999b7890bd859ac$a05d25969979745218d0bc742ff38a5032d9c88f1d88058b27b935d6994c654d45782b0e59d69f4f02460d05a8afe2ffca9c0a53eeb194430eb5d8b1439e2810', '胶片爱好者', 'film@douban-demo.cn', '13800000004', 'images/avatar/avatar-04.svg', 'user', 1, '2026-12-13 10:20:00');
-- zhao_users：共 4 条测试数据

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
  review_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  movie_id   INTEGER,
  book_id    INTEGER,
  score      INTEGER NOT NULL,
  content    TEXT    NOT NULL,
  created_at TEXT    NOT NULL,
  FOREIGN KEY (user_id) REFERENCES zhao_users (user_id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES zhao_movies (movie_id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES zhao_books (book_id) ON DELETE CASCADE
);

INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (1, 2, 1, NULL, 5, '希望是美好的事物，也许是人间至善，而美好的事物永不消逝。二十年凿出的那条隧道，是我看过最浪漫的坚持。', '2026-12-08 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (2, 4, 1, NULL, 5, '每年重看一遍，每次都在安迪爬出下水道张开双臂的那一幕起鸡皮疙瘩。', '2026-12-09 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (3, 3, 2, NULL, 5, '张国荣的程蝶衣是华语影史最无法复制的角色，人戏不分四个字被他演成了命。', '2026-12-09 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (4, 2, 6, NULL, 5, '小时候看是奇幻冒险，长大后再看全是成年人的隐喻：名字、工作、贪欲，还有回不去的来路。', '2026-12-10 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (5, 4, 8, NULL, 4, '结构精巧到像一枚齿轮，梦境层层嵌套，最后那个陀螺转得人心慌。', '2026-12-11 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (6, 3, 12, NULL, 5, '天台那场戏，两个身份错位的人对视，谁都没有赢。港片黄金时代的巅峰。', '2026-12-12 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (7, 2, 24, NULL, 5, '笑着进去，哭着出来。程勇在法庭上的那段话，把这个时代的疼都说了。', '2026-12-13 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (8, 3, NULL, 1, 5, '余华的笔冷得像刀，读完《活着》才明白，活着不需要理由，活着本身就是理由。', '2026-12-08 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (9, 2, NULL, 3, 5, '黑暗森林法则一出来，整个宇宙的写法都被改写了。中国科幻的天花板。', '2026-12-10 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (10, 4, NULL, 6, 5, '两条线并行推进，越读到后面越冷。东野圭吾把「共犯」写成了最深的羁绊。', '2026-12-11 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (11, 3, NULL, 16, 5, '每次重读都有新发现，判词与诗句像谜面，曹雪芹把一整个时代缝进了大观园。', '2026-12-12 10:20:00');
INSERT INTO zhao_reviews (review_id, user_id, movie_id, book_id, score, content, created_at) VALUES (12, 2, NULL, 10, 4, '视角宏大，把七万年压缩进一本书，读完会对「人类」这个词产生陌生感。', '2026-12-13 10:20:00');
-- zhao_reviews：共 12 条测试数据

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

-- ---------- 索引 ----------
CREATE INDEX idx_books_title    ON zhao_books (title);
CREATE UNIQUE INDEX idx_fav_user_book  ON zhao_favorites (user_id, book_id);
CREATE UNIQUE INDEX idx_fav_user_movie ON zhao_favorites (user_id, movie_id);
CREATE INDEX idx_movies_genres  ON zhao_movies (genres);
CREATE INDEX idx_movies_title   ON zhao_movies (title);
CREATE INDEX idx_reviews_book   ON zhao_reviews (book_id);
CREATE INDEX idx_reviews_movie  ON zhao_reviews (movie_id);

COMMIT;
