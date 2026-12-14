/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：db/seed-data.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库测试数据。电影 24 条、图书 18 条、用户 12 条、短评 400+ 条（由模板
 *       确定性生成，含评分分布、有用数与发表时间）、观看标记 12 条、收藏 8 条。
 *       封面图统一指向本地 images 目录（全本地资源）。
 */

/** 相对今天推算日期字符串，便于仪表盘「近 7 天新增」图表展示真实趋势 */
function zhaoDaysAgo(days, hour = 10, minute = 20) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

const ZHAO_MOVIES = [
  {
    title: '肖申克的救赎', original_title: 'The Shawshank Redemption', cover: 'images/poster/mv-01.svg',
    director: '弗兰克·德拉邦特', actors: '蒂姆·罗宾斯 / 摩根·弗里曼 / 鲍勃·冈顿', year: 1994, region: '美国',
    genres: '剧情 / 犯罪', duration: 142, rating: 9.7, rating_count: 2876541, created_at: zhaoDaysAgo(2),
    summary: '一场谋杀案使银行家安迪蒙冤入狱，在肖申克监狱中他结识了瑞德，并用二十年时间凿出一条通往自由的隧道。影片以希望与体制化之间的张力，讲述了一个关于忍耐、友谊与救赎的故事。'
  },
  {
    title: '霸王别姬', original_title: 'Farewell My Concubine', cover: 'images/poster/mv-02.svg',
    director: '陈凯歌', actors: '张国荣 / 张丰毅 / 巩俐', year: 1993, region: '中国大陆',
    genres: '剧情 / 爱情 / 同性', duration: 171, rating: 9.6, rating_count: 2130987, created_at: zhaoDaysAgo(3),
    summary: '程蝶衣与段小楼自幼在科班学戏，一生成角也一生入戏。半个世纪的时代洪流冲刷着戏台与人生，人戏不分的痴迷最终成了最锋利的刀。'
  },
  {
    title: '阿甘正传', original_title: 'Forrest Gump', cover: 'images/poster/mv-03.svg',
    director: '罗伯特·泽米吉斯', actors: '汤姆·汉克斯 / 罗宾·怀特', year: 1994, region: '美国',
    genres: '剧情 / 爱情', duration: 142, rating: 9.5, rating_count: 2216543, created_at: zhaoDaysAgo(4),
    summary: '智商只有 75 的阿甘凭着单纯的信念跑过球场、战场与整个时代，无意间见证了美国数十年的历史变迁。他说：人生就像一盒巧克力。'
  },
  {
    title: '泰坦尼克号', original_title: 'Titanic', cover: 'images/poster/mv-04.svg',
    director: '詹姆斯·卡梅隆', actors: '莱昂纳多·迪卡普里奥 / 凯特·温丝莱特', year: 1997, region: '美国',
    genres: '剧情 / 爱情 / 灾难', duration: 194, rating: 9.5, rating_count: 1987654, created_at: zhaoDaysAgo(5),
    summary: '一艘号称永不沉没的巨轮，一段跨越阶层的爱情。冰海沉船的三个小时里，人性的高贵与卑劣同时浮出水面。'
  },
  {
    title: '这个杀手不太冷', original_title: 'Léon', cover: 'images/poster/mv-05.svg',
    director: '吕克·贝松', actors: '让·雷诺 / 娜塔莉·波特曼 / 加里·奥德曼', year: 1994, region: '法国',
    genres: '剧情 / 动作 / 犯罪', duration: 110, rating: 9.4, rating_count: 2314567, created_at: zhaoDaysAgo(6),
    summary: '孤独的职业杀手里昂收留了全家被杀的少女玛蒂尔达，两个人用一盆绿植和一杯牛奶互相取暖，最终以生命完成守护。'
  },
  {
    title: '千与千寻', original_title: '千と千尋の神隠し', cover: 'images/poster/mv-06.svg',
    director: '宫崎骏', actors: '柊瑠美 / 入野自由 / 夏木真理', year: 2001, region: '日本',
    genres: '动画 / 奇幻 / 冒险', duration: 125, rating: 9.4, rating_count: 2112345, created_at: zhaoDaysAgo(7),
    summary: '十岁的千寻误入神灵世界，父母变成猪，她只能在汤屋打工求生。名字被夺走之前，她必须记住自己是谁。'
  },
  {
    title: '辛德勒的名单', original_title: "Schindler's List", cover: 'images/poster/mv-07.svg',
    director: '史蒂文·斯皮尔伯格', actors: '连姆·尼森 / 本·金斯利 / 拉尔夫·费因斯', year: 1993, region: '美国',
    genres: '剧情 / 历史 / 战争', duration: 195, rating: 9.6, rating_count: 1098765, created_at: zhaoDaysAgo(8),
    summary: '黑白影像里的克拉科夫，德国商人辛德勒用一份名单买下一千一百条生命。这份名单，就是整个世界的重量。'
  },
  {
    title: '盗梦空间', original_title: 'Inception', cover: 'images/poster/mv-08.svg',
    director: '克里斯托弗·诺兰', actors: '莱昂纳多·迪卡普里奥 / 约瑟夫·高登-莱维特', year: 2010, region: '美国',
    genres: '剧情 / 科幻 / 悬疑', duration: 148, rating: 9.4, rating_count: 1987654, created_at: zhaoDaysAgo(9),
    summary: '柯布带领团队潜入他人梦境植入意念，梦中有梦，层层下坠。最后一幕的陀螺是否停下，成了影史最著名的悬念。'
  },
  {
    title: '星际穿越', original_title: 'Interstellar', cover: 'images/poster/mv-09.svg',
    director: '克里斯托弗·诺兰', actors: '马修·麦康纳 / 安妮·海瑟薇 / 杰西卡·查斯坦', year: 2014, region: '美国',
    genres: '剧情 / 科幻 / 冒险', duration: 169, rating: 9.4, rating_count: 1876543, created_at: zhaoDaysAgo(10),
    summary: '地球荒漠化，库珀穿越虫洞寻找人类新家园。时间在不同引力场里流速不同，父女之间的爱成了唯一能穿越维度的东西。'
  },
  {
    title: '楚门的世界', original_title: 'The Truman Show', cover: 'images/poster/mv-10.svg',
    director: '彼得·威尔', actors: '金·凯瑞 / 劳拉·琳妮 / 艾德·哈里斯', year: 1998, region: '美国',
    genres: '剧情 / 科幻', duration: 103, rating: 9.4, rating_count: 1654321, created_at: zhaoDaysAgo(11),
    summary: '楚门的一生都是一档真人秀，整座小镇是布景，所有人都是演员。当他扬帆撞上画着天空的墙，观众第一次为真实鼓掌。'
  },
  {
    title: '忠犬八公的故事', original_title: "Hachi: A Dog's Tale", cover: 'images/poster/mv-11.svg',
    director: '莱塞·霍尔斯道姆', actors: '理查·基尔 / 琼·艾伦', year: 2009, region: '美国',
    genres: '剧情', duration: 93, rating: 9.4, rating_count: 1432109, created_at: zhaoDaysAgo(12),
    summary: '秋田犬八公每天在车站等主人下班，主人去世后，它仍在同一个位置等了九年，直到生命的最后一刻。'
  },
  {
    title: '无间道', original_title: 'Infernal Affairs', cover: 'images/poster/mv-12.svg',
    director: '刘伟强 / 麦兆辉', actors: '刘德华 / 梁朝伟 / 黄秋生 / 曾志伟', year: 2002, region: '中国香港',
    genres: '剧情 / 犯罪 / 悬疑', duration: 101, rating: 9.3, rating_count: 1543210, created_at: zhaoDaysAgo(13),
    summary: '警队卧底与黑帮内鬼，两个身份颠倒的人在天台相遇。警察与匪徒都在扮演别人的角色，最后谁也没能走回自己。'
  },
  {
    title: '海上钢琴师', original_title: "La leggenda del pianista sull'oceano", cover: 'images/poster/mv-13.svg',
    director: '朱塞佩·托纳多雷', actors: '蒂姆·罗斯 / 普路特·泰勒·文斯', year: 1998, region: '意大利',
    genres: '剧情 / 音乐', duration: 165, rating: 9.3, rating_count: 1432100, created_at: zhaoDaysAgo(14),
    summary: '生于船上、一生未踏陆地的钢琴师一九〇〇，用琴键描述他从未见过的世界。城市的街道有无数条，而他只想守住有限的那八十八个键。'
  },
  {
    title: '大话西游之大圣娶亲', original_title: 'A Chinese Odyssey Part Two', cover: 'images/poster/mv-14.svg',
    director: '刘镇伟', actors: '周星驰 / 吴孟达 / 朱茵', year: 1995, region: '中国香港',
    genres: '喜剧 / 爱情 / 奇幻', duration: 95, rating: 9.2, rating_count: 1654321, created_at: zhaoDaysAgo(1),
    summary: '至尊宝戴上金箍便不能再爱她，不戴金箍便不能救她。那句「曾经有一份真诚的爱情」成了一代人的爱情启蒙。'
  },
  {
    title: '疯狂动物城', original_title: 'Zootopia', cover: 'images/poster/mv-15.svg',
    director: '拜伦·霍华德 / 瑞奇·摩尔', actors: '金妮弗·古德温 / 杰森·贝特曼', year: 2016, region: '美国',
    genres: '动画 / 喜剧 / 冒险', duration: 109, rating: 9.2, rating_count: 1876540, created_at: zhaoDaysAgo(2),
    summary: '兔子朱迪成为动物城第一位兔子警官，与狐狸尼克联手破获失踪案。一部披着童话外衣的偏见与共存寓言。'
  },
  {
    title: '让子弹飞', original_title: 'Let the Bullets Fly', cover: 'images/poster/mv-16.svg',
    director: '姜文', actors: '姜文 / 葛优 / 周润发', year: 2010, region: '中国大陆',
    genres: '剧情 / 喜剧 / 动作', duration: 132, rating: 9.0, rating_count: 1432109, created_at: zhaoDaysAgo(3),
    summary: '土匪张麻子冒充县长赴任鹅城，与地头蛇黄四郎斗智斗勇。站着把钱挣了，也让子弹再飞一会儿。'
  },
  {
    title: '三傻大闹宝莱坞', original_title: '3 Idiots', cover: 'images/poster/mv-17.svg',
    director: '拉库马·希拉尼', actors: '阿米尔·汗 / 卡琳娜·卡普', year: 2009, region: '印度',
    genres: '剧情 / 喜剧 / 爱情', duration: 171, rating: 9.2, rating_count: 1654321, created_at: zhaoDaysAgo(4),
    summary: '在填鸭式教育的工程学院里，兰彻用「一切顺利」打破了所有人的焦虑。追求卓越，成功自然会追随而来。'
  },
  {
    title: '教父', original_title: 'The Godfather', cover: 'images/poster/mv-18.svg',
    director: '弗朗西斯·福特·科波拉', actors: '马龙·白兰度 / 阿尔·帕西诺', year: 1972, region: '美国',
    genres: '剧情 / 犯罪', duration: 175, rating: 9.3, rating_count: 987654, created_at: zhaoDaysAgo(5),
    summary: '柯里昂家族的权力交接史诗。老教父用尊重换取忠诚，小儿子迈克却在一次次选择中变成了自己最不想成为的人。'
  },
  {
    title: '触不可及', original_title: 'Intouchables', cover: 'images/poster/mv-19.svg',
    director: '奥利维埃·纳卡什 / 埃里克·托莱达诺', actors: '弗朗索瓦·克鲁塞 / 奥玛·希', year: 2011, region: '法国',
    genres: '剧情 / 喜剧', duration: 112, rating: 9.3, rating_count: 1098765, created_at: zhaoDaysAgo(6),
    summary: '瘫痪的富豪菲利普与街头青年德里斯成了彼此生命里的例外。没有同情，只有平等，这才是最好的照顾。'
  },
  {
    title: '熔炉', original_title: '도가니', cover: 'images/poster/mv-20.svg',
    director: '黄东赫', actors: '孔侑 / 郑有美', year: 2011, region: '韩国',
    genres: '剧情', duration: 125, rating: 9.4, rating_count: 876543, created_at: zhaoDaysAgo(7),
    summary: '聋哑学校的性侵丑闻被一位美术老师揭开，真相与权力正面相撞。我们一路奋战，不是为了改变世界，而是为了不让世界改变我们。'
  },
  {
    title: '寄生虫', original_title: '기생충', cover: 'images/poster/mv-21.svg',
    director: '奉俊昊', actors: '宋康昊 / 李善均 / 曹如晶', year: 2019, region: '韩国',
    genres: '剧情 / 喜剧', duration: 132, rating: 8.8, rating_count: 1234567, created_at: zhaoDaysAgo(8),
    summary: '住在半地下室的一家四口逐个潜入富豪宅邸工作，一场暴雨冲垮了两个阶层的伪装，气味成了无法跨越的界限。'
  },
  {
    title: '流浪地球', original_title: 'The Wandering Earth', cover: 'images/poster/mv-22.svg',
    director: '郭帆', actors: '屈楚萧 / 吴京 / 李光洁', year: 2019, region: '中国大陆',
    genres: '科幻 / 灾难', duration: 125, rating: 7.9, rating_count: 1543210, created_at: zhaoDaysAgo(9),
    summary: '太阳即将毁灭，人类为地球装上万座行星发动机开启两千年流浪。带着家园逃跑，是中国科幻给出的答案。'
  },
  {
    title: '哪吒之魔童降世', original_title: 'Ne Zha', cover: 'images/poster/mv-23.svg',
    director: '饺子', actors: '吕艳婷 / 囧森瑟夫 / 瀚墨', year: 2019, region: '中国大陆',
    genres: '动画 / 奇幻', duration: 110, rating: 8.4, rating_count: 1654321, created_at: zhaoDaysAgo(1),
    summary: '魔丸转世的哪吒被全陈塘关视为妖怪，唯有父母与师父相信他。「我命由我不由天」，成了国漫崛起的那句口号。'
  },
  {
    title: '我不是药神', original_title: 'Dying to Survive', cover: 'images/poster/mv-24.svg',
    director: '文牧野', actors: '徐峥 / 王传君 / 周一围', year: 2018, region: '中国大陆',
    genres: '剧情 / 喜剧', duration: 117, rating: 9.0, rating_count: 1876543, created_at: zhaoDaysAgo(2),
    summary: '保健品店老板程勇走私印度仿制药，从赚钱到救命，他最终赔上自己换回一线生机。世界上只有一种病，就是穷病。'
  }
];

const ZHAO_BOOKS = [
  {
    title: '活着', author: '余华', publisher: '作家出版社', publish_date: '2012-08', cover: 'images/cover/bk-01.svg',
    isbn: '9787506365437', price: 28.0, rating: 9.4, rating_count: 654321, created_at: zhaoDaysAgo(2),
    summary: '福贵从地主少爷败光家产，历经战乱与亲人一个个离去，最后只剩一头老牛与他相伴。活着本身，就是全部的力气。'
  },
  {
    title: '百年孤独', author: '加西亚·马尔克斯', publisher: '南海出版公司', publish_date: '2011-06', cover: 'images/cover/bk-02.svg',
    isbn: '9787544253994', price: 39.5, rating: 9.3, rating_count: 543210, created_at: zhaoDaysAgo(3),
    summary: '布恩迪亚家族七代人在马孔多镇上循环着相似的名字与命运。多年以后，面对行刑队，奥雷里亚诺会想起那个看冰块的下午。'
  },
  {
    title: '三体', author: '刘慈欣', publisher: '重庆出版社', publish_date: '2008-01', cover: 'images/cover/bk-03.svg',
    isbn: '9787536692930', price: 23.0, rating: 9.3, rating_count: 432109, created_at: zhaoDaysAgo(4),
    summary: '一串来自宇宙的信号让人类第一次知道黑暗森林的存在。三体文明的舰队已经启航，而人类的回答只有一个字：该打。'
  },
  {
    title: '追风筝的人', author: '卡勒德·胡赛尼', publisher: '上海人民出版社', publish_date: '2006-05', cover: 'images/cover/bk-04.svg',
    isbn: '9787208061644', price: 29.0, rating: 8.9, rating_count: 398765, created_at: zhaoDaysAgo(5),
    summary: '阿米尔与哈桑在喀布尔的巷子里度过童年，一次背叛与一场战争让他们天各一方。为你，千千万万遍。'
  },
  {
    title: '解忧杂货店', author: '东野圭吾', publisher: '南海出版公司', publish_date: '2014-05', cover: 'images/cover/bk-05.svg',
    isbn: '9787544270878', price: 39.5, rating: 8.5, rating_count: 387654, created_at: zhaoDaysAgo(6),
    summary: '三个小偷躲进废弃的杂货店，随手回了一封三十年前投进卷帘门的求助信，由此串起数个陌生人的命运。'
  },
  {
    title: '白夜行', author: '东野圭吾', publisher: '南海出版公司', publish_date: '2013-03', cover: 'images/cover/bk-06.svg',
    isbn: '9787544258609', price: 39.5, rating: 9.1, rating_count: 376543, created_at: zhaoDaysAgo(7),
    summary: '雪穗与亮司自幼被一桩凶案连在一起，一个在阳光下扮演完美，一个在黑暗里替她清除障碍。我的天空没有太阳，却有东西代替了太阳。'
  },
  {
    title: '平凡的世界', author: '路遥', publisher: '北京十月文艺出版社', publish_date: '2012-03', cover: 'images/cover/bk-07.svg',
    isbn: '9787530216781', price: 108.0, rating: 9.0, rating_count: 365432, created_at: zhaoDaysAgo(8),
    summary: '孙少安与孙少平兄弟在陕北土地上挣扎、奋斗、相爱与失去。平凡的生活里，也有不平凡的坚持与尊严。'
  },
  {
    title: '围城', author: '钱钟书', publisher: '人民文学出版社', publish_date: '1991-02', cover: 'images/cover/bk-08.svg',
    isbn: '9787020024759', price: 19.0, rating: 9.0, rating_count: 354321, created_at: zhaoDaysAgo(9),
    summary: '方鸿渐带着一张假文凭回国，在婚姻、职场与人情里反复进出。城外的人想进去，城里的人想出来。'
  },
  {
    title: '小王子', author: '圣埃克苏佩里', publisher: '人民文学出版社', publish_date: '2003-08', cover: 'images/cover/bk-09.svg',
    isbn: '9787020042494', price: 22.0, rating: 9.0, rating_count: 543210, created_at: zhaoDaysAgo(10),
    summary: '飞行员在撒哈拉遇见来自 B612 星球的小王子，听他讲述玫瑰、狐狸与六颗星球的故事。本质的东西，眼睛是看不见的。'
  },
  {
    title: '人类简史', author: '尤瓦尔·赫拉利', publisher: '中信出版社', publish_date: '2014-11', cover: 'images/cover/bk-10.svg',
    isbn: '9787508647357', price: 68.0, rating: 9.1, rating_count: 321098, created_at: zhaoDaysAgo(11),
    summary: '从认知革命到基因技术，智人如何靠讲故事的能力建立起国家、货币与宗教，成为地球的主宰，又走向何处。'
  },
  {
    title: '万历十五年', author: '黄仁宇', publisher: '中华书局', publish_date: '2007-01', cover: 'images/cover/bk-11.svg',
    isbn: '9787101052039', price: 18.0, rating: 8.9, rating_count: 210987, created_at: zhaoDaysAgo(12),
    summary: '公元 1587 年，看似无事发生，却已注定王朝的结局。黄仁宇以大历史观写下皇帝、首辅、将领与思想家的困局。'
  },
  {
    title: '月亮与六便士', author: '毛姆', publisher: '上海译文出版社', publish_date: '2009-10', cover: 'images/cover/bk-12.svg',
    isbn: '9787532749812', price: 25.0, rating: 9.0, rating_count: 309876, created_at: zhaoDaysAgo(13),
    summary: '证券经纪人思特里克兰德中年抛妻弃子去画画，在贫困与病痛中追逐那道月光。满地都是六便士，他却抬头看见了月亮。'
  },
  {
    title: '局外人', author: '加缪', publisher: '上海译文出版社', publish_date: '2010-08', cover: 'images/cover/bk-13.svg',
    isbn: '9787532750375', price: 22.0, rating: 9.0, rating_count: 198765, created_at: zhaoDaysAgo(14),
    summary: '默尔索在母亲葬礼上没有哭，后来在一次偶然中杀了人。审判的真正罪名，似乎是他没有按世界期待的方式悲伤。'
  },
  {
    title: '挪威的森林', author: '村上春树', publisher: '上海译文出版社', publish_date: '2007-07', cover: 'images/cover/bk-14.svg',
    isbn: '9787532741540', price: 36.0, rating: 8.5, rating_count: 287654, created_at: zhaoDaysAgo(1),
    summary: '渡边在直子与绿子之间穿行，一边是死亡的阴影，一边是活着的明亮。死并非生的对立面，而是作为生的一部分永存。'
  },
  {
    title: '撒哈拉的故事', author: '三毛', publisher: '北京十月文艺出版社', publish_date: '2011-07', cover: 'images/cover/bk-15.svg',
    isbn: '9787530210499', price: 32.0, rating: 8.8, rating_count: 176543, created_at: zhaoDaysAgo(2),
    summary: '三毛与荷西在西属撒哈拉的生活记录：用棺材板做家具，给邻居治病，在沙漠里结婚。荒凉之地也能开出浪漫。'
  },
  {
    title: '红楼梦', author: '曹雪芹', publisher: '人民文学出版社', publish_date: '1996-12', cover: 'images/cover/bk-16.svg',
    isbn: '9787020002207', price: 59.7, rating: 9.6, rating_count: 765432, created_at: zhaoDaysAgo(3),
    summary: '贾府由盛转衰的百年画卷，宝玉与黛玉的爱情在家族利益的棋盘上无处安放。满纸荒唐言，一把辛酸泪。'
  },
  {
    title: '乡土中国', author: '费孝通', publisher: '北京大学出版社', publish_date: '2012-10', cover: 'images/cover/bk-17.svg',
    isbn: '9787301211366', price: 28.0, rating: 9.2, rating_count: 165432, created_at: zhaoDaysAgo(4),
    summary: '从差序格局到礼治秩序，费孝通以十四篇文章解剖中国基层社会的结构，是理解中国人际关系的一把钥匙。'
  },
  {
    title: '沉默的大多数', author: '王小波', publisher: '中国青年出版社', publish_date: '2009-01', cover: 'images/cover/bk-18.svg',
    isbn: '9787500688334', price: 28.0, rating: 9.0, rating_count: 154321, created_at: zhaoDaysAgo(5),
    summary: '王小波的杂文合集，谈沉默、谈智慧、谈一只特立独行的猪。沉默的大多数里，总要有人开口说话。'
  }
];

const ZHAO_BASE_USERS = [
  { username: 'admin', password: '123456', nickname: '管理员·赵国庆', email: 'admin@douban-demo.cn', phone: '13800000001', avatar: 'images/avatar/avatar-default.svg', role: 'admin', created_at: zhaoDaysAgo(30) },
  { username: 'zhaomovie', password: 'a123456', nickname: '光影捕手', email: 'movie@douban-demo.cn', phone: '13800000002', avatar: 'images/avatar/avatar-02.svg', role: 'user', created_at: zhaoDaysAgo(6) },
  { username: 'zhaobook', password: 'a123456', nickname: '深夜书虫', email: 'book@douban-demo.cn', phone: '13800000003', avatar: 'images/avatar/avatar-03.svg', role: 'user', created_at: zhaoDaysAgo(4) },
  { username: 'zhaofilm', password: 'a123456', nickname: '胶片爱好者', email: 'film@douban-demo.cn', phone: '13800000004', avatar: 'images/avatar/avatar-04.svg', role: 'user', created_at: zhaoDaysAgo(1) }
];

/** 短评作者（演示用友邻），密码统一 a123456，头像复用本地 4 张 SVG */
const ZHAO_REVIEWER_NAMES = [
  ['jiangxiaoyu', '江声'],
  ['amovie', '阿甘的巧克力'],
  ['lengyue', '冷月葬花魂'],
  ['xiaowang', '王二'],
  ['yefeng', '夜风'],
  ['shudong', '书洞'],
  ['nanfeng', '南风'],
  ['qingqing', '青青子衿']
];

const ZHAO_EXTRA_USERS = ZHAO_REVIEWER_NAMES.map(([username, nickname], index) => ({
  username,
  password: 'a123456',
  nickname,
  email: `${username}@douban-demo.cn`,
  phone: `138000000${String(5 + index).padStart(2, '0')}`,
  avatar: `images/avatar/avatar-0${2 + (index % 3)}.svg`,
  role: 'user',
  created_at: zhaoDaysAgo(24 - index)
}));

const ZHAO_USERS = ZHAO_BASE_USERS.concat(ZHAO_EXTRA_USERS);

/** 确定性伪随机：同一条目每次生成的数据完全一致，保证数据库可重复重建 */
function zhaoRandom(seed) {
  let value = (seed + 1) * 9301 + 49297;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

/** 按条目评分给出 5→1 星的人数权重，让评分分布与条目均分保持一致 */
function zhaoScoreWeights(rating) {
  if (rating >= 9.4) return [78, 16, 4, 1, 1];
  if (rating >= 9.0) return [62, 25, 9, 3, 1];
  if (rating >= 8.6) return [46, 30, 16, 5, 3];
  return [33, 30, 23, 9, 5];
}

/** 按权重把 total 个评分名额分配到 5→1 星，并用确定性随机打乱顺序 */
function zhaoBuildScores(random, total, rating) {
  const weights = zhaoScoreWeights(Number(rating) || 8);
  const scores = [];
  weights.forEach((weight, position) => {
    const count = Math.round((total * weight) / 100);
    for (let cursor = 0; cursor < count; cursor += 1) {
      scores.push(5 - position);
    }
  });
  while (scores.length < total) {
    scores.push(5);
  }
  scores.length = total;
  for (let cursor = scores.length - 1; cursor > 0; cursor -= 1) {
    const swap = Math.floor(random() * (cursor + 1));
    [scores[cursor], scores[swap]] = [scores[swap], scores[cursor]];
  }
  return scores;
}

/** 短评文案模板：按星级区分「开头 + 结尾」两段组合，保证同一条目内文案不重复 */
const ZHAO_MOVIE_TEMPLATES = {
  5: {
    heads: [
      '《{title}》是那种看完会沉默很久的电影，',
      '二刷依然震撼，{title}的每个细节都在为结尾服务，',
      '摄影、配乐、表演全部在线，',
      '把很重的情感拍得毫不费力，',
      '散场后一个人走了两站路才缓过来，',
      '这些年看过不少同类型的片子，{title}仍是最好的那一档，'
    ],
    tails: [
      '情绪一直压到最后一刻才炸开。',
      '没有一处是废笔。',
      '值得一张大银幕的票。',
      '后劲比想象中大得多。',
      '看完只想安静地坐一会儿。'
    ]
  },
  4: {
    heads: [
      '整体很扎实，{title}中段稍微拖了一点，',
      '故事讲得清楚，人物也立得住，',
      '喜欢它对情绪的克制，',
      '剧本有想法，表演也在线，',
      '技术层面几乎挑不出毛病，'
    ],
    tails: [
      '但瑕不掩瑜，值得一张电影票。',
      '是这个档期里少见的稳。',
      '差一点点就能到满分。',
      '不靠煽情取胜，反而更有力量。'
    ]
  },
  3: {
    heads: [
      '中规中矩，{title}该有的都有，',
      '视听不错，剧本偏平，',
      '前半小时很抓人，后半段有点泄气，',
      '完成度尚可，只是缺少记忆点，'
    ],
    tails: [
      '就是少了点让人记住的瞬间。',
      '适合周末在家随便看看。',
      '只能算合格。'
    ]
  },
  2: {
    heads: [
      '期待值被抬得太高了，',
      '设定挺有意思，可惜没讲透，',
      '宣传比正片好看，'
    ],
    tails: ['节奏让我有点坐不住。', '停在及格线以下。']
  },
  1: {
    heads: ['不太合我的胃口，', '从头到尾都没进入状态，'],
    tails: ['看了半小时就开始走神。', '可惜了这么好的题材。', '不是我的菜。']
  }
};

const ZHAO_BOOK_TEMPLATES = {
  5: {
    heads: [
      '《{title}》是那种读完之后会安静很久的书，',
      '一口气读到凌晨，',
      '文字干净有力量，',
      '读之前以为是任务，读之后变成了享受，',
      '合上书的那一刻有点失落，',
      '很久没有遇到这么诚实的文字了，'
    ],
    tails: [
      '很多句子想抄下来。',
      '值得反复重读。',
      '把很难讲的东西讲得特别诚实。',
      '{title}推荐给每一个人。',
      '让我舍不得读完。'
    ]
  },
  4: {
    heads: [
      '结构扎实，观点清晰，',
      '读起来很顺，作者的分寸感很好，',
      '有些段落特别打动我，',
      '视角不大但写得很深，'
    ],
    tails: [
      '中间几章略啰嗦，但整体很值得。',
      '适合慢慢看。',
      '不是完美的书，但确实是好书。'
    ]
  },
  3: {
    heads: ['中规中矩，', '题材不错，展开一般，', '信息量够，文笔普通，'],
    tails: ['该讲的都讲了，深度上差了一口气。', '适合通勤路上翻。', '读完记住的不多。', '读完印象不深。']
  },
  2: {
    heads: ['期待太高，读下来有点失望，', '前半本还行，后面越来越散，'],
    tails: ['论证撑不起这个题目。', '最后几十页基本是跳着看的。', '可能是我没读懂。']
  },
  1: {
    heads: ['文风不太适应，', '和宣传的完全不是一回事，'],
    tails: ['翻了几十页就放下了。', '读得很痛苦，只能放弃。', '买了有点后悔。']
  }
};

/** 生成某个条目的短评列表（9~12 条，评分分布贴合条目均分，文案不重复） */
function zhaoBuildItemReviews(type, index, item) {
  const random = zhaoRandom(index * 7 + (type === 'book' ? 31 : 3));
  const reviewerNames = ZHAO_BASE_USERS.slice(1).concat(ZHAO_EXTRA_USERS).map((user) => user.username);
  const templates = type === 'book' ? ZHAO_BOOK_TEMPLATES : ZHAO_MOVIE_TEMPLATES;
  const count = 9 + (index % 4);
  const scores = zhaoBuildScores(random, count, item.rating);
  const list = [];
  for (let cursor = 0; cursor < count; cursor += 1) {
    const score = scores[cursor];
    const template = templates[score];
    const head = template.heads[(index + cursor) % template.heads.length];
    const tail = template.tails[(index * 2 + cursor) % template.tails.length];
    list.push({
      user: reviewerNames[(index * 3 + cursor) % reviewerNames.length],
      type,
      index,
      score,
      content: `${head}${tail}`.replace(/\{title\}/g, item.title),
      useful_count: ((index * 13 + cursor * 7) % 46) + (score === 5 ? 12 : 0),
      created_at: zhaoDaysAgo(1 + ((index * 5 + cursor * 3) % 40), 8 + ((index + cursor) % 12), (cursor * 7) % 60)
    });
  }
  return list;
}

/** 精选短评：为首页热门条目手写的真实感短评 */
const ZHAO_FEATURED_REVIEWS = [
  { user: 'zhaomovie', type: 'movie', index: 1, score: 5, useful_count: 128, content: '希望是美好的事物，也许是人间至善，而美好的事物永不消逝。二十年凿出的那条隧道，是我看过最浪漫的坚持。', created_at: zhaoDaysAgo(6) },
  { user: 'zhaofilm', type: 'movie', index: 1, score: 5, useful_count: 86, content: '每年重看一遍，每次都在安迪爬出下水道张开双臂的那一幕起鸡皮疙瘩。', created_at: zhaoDaysAgo(5) },
  { user: 'zhaobook', type: 'movie', index: 2, score: 5, useful_count: 74, content: '张国荣的程蝶衣是华语影史最无法复制的角色，人戏不分四个字被他演成了命。', created_at: zhaoDaysAgo(5) },
  { user: 'zhaomovie', type: 'movie', index: 6, score: 5, useful_count: 65, content: '小时候看是奇幻冒险，长大后再看全是成年人的隐喻：名字、工作、贪欲，还有回不去的来路。', created_at: zhaoDaysAgo(4) },
  { user: 'zhaofilm', type: 'movie', index: 8, score: 4, useful_count: 41, content: '结构精巧到像一枚齿轮，梦境层层嵌套，最后那个陀螺转得人心慌。', created_at: zhaoDaysAgo(3) },
  { user: 'zhaobook', type: 'movie', index: 12, score: 5, useful_count: 59, content: '天台那场戏，两个身份错位的人对视，谁都没有赢。港片黄金时代的巅峰。', created_at: zhaoDaysAgo(2) },
  { user: 'zhaomovie', type: 'movie', index: 24, score: 5, useful_count: 97, content: '笑着进去，哭着出来。程勇在法庭上的那段话，把这个时代的疼都说了。', created_at: zhaoDaysAgo(1) },
  { user: 'zhaobook', type: 'book', index: 1, score: 5, useful_count: 112, content: '余华的笔冷得像刀，读完《活着》才明白，活着不需要理由，活着本身就是理由。', created_at: zhaoDaysAgo(6) },
  { user: 'zhaomovie', type: 'book', index: 3, score: 5, useful_count: 88, content: '黑暗森林法则一出来，整个宇宙的写法都被改写了。中国科幻的天花板。', created_at: zhaoDaysAgo(4) },
  { user: 'zhaofilm', type: 'book', index: 6, score: 5, useful_count: 53, content: '两条线并行推进，越读到后面越冷。东野圭吾把「共犯」写成了最深的羁绊。', created_at: zhaoDaysAgo(3) },
  { user: 'zhaobook', type: 'book', index: 16, score: 5, useful_count: 76, content: '每次重读都有新发现，判词与诗句像谜面，曹雪芹把一整个时代缝进了大观园。', created_at: zhaoDaysAgo(2) },
  { user: 'zhaomovie', type: 'book', index: 10, score: 4, useful_count: 34, content: '视角宏大，把七万年压缩进一本书，读完会对「人类」这个词产生陌生感。', created_at: zhaoDaysAgo(1) }
];

/** 全部短评 = 精选短评 + 每个条目批量生成的短评（movie 序号 / book 序号均从 1 开始） */
const ZHAO_REVIEWS = ZHAO_FEATURED_REVIEWS.concat(
  ZHAO_MOVIES.reduce((list, movie, index) => list.concat(zhaoBuildItemReviews('movie', index + 1, movie)), []),
  ZHAO_BOOKS.reduce((list, book, index) => list.concat(zhaoBuildItemReviews('book', index + 1, book)), [])
);

/** 观看标记：wish 想看/想读、doing 在看/在读、done 看过/读过 */
const ZHAO_MARKS = [
  { user: 'zhaomovie', type: 'movie', index: 1, status: 'done', created_at: zhaoDaysAgo(9), updated_at: zhaoDaysAgo(9) },
  { user: 'zhaomovie', type: 'movie', index: 8, status: 'done', created_at: zhaoDaysAgo(7), updated_at: zhaoDaysAgo(7) },
  { user: 'zhaomovie', type: 'movie', index: 21, status: 'wish', created_at: zhaoDaysAgo(2), updated_at: zhaoDaysAgo(2) },
  { user: 'zhaomovie', type: 'book', index: 3, status: 'doing', created_at: zhaoDaysAgo(4), updated_at: zhaoDaysAgo(1) },
  { user: 'zhaobook', type: 'book', index: 1, status: 'done', created_at: zhaoDaysAgo(8), updated_at: zhaoDaysAgo(8) },
  { user: 'zhaobook', type: 'book', index: 16, status: 'done', created_at: zhaoDaysAgo(6), updated_at: zhaoDaysAgo(6) },
  { user: 'zhaobook', type: 'book', index: 7, status: 'wish', created_at: zhaoDaysAgo(3), updated_at: zhaoDaysAgo(3) },
  { user: 'zhaobook', type: 'movie', index: 2, status: 'done', created_at: zhaoDaysAgo(5), updated_at: zhaoDaysAgo(5) },
  { user: 'zhaofilm', type: 'movie', index: 6, status: 'done', created_at: zhaoDaysAgo(6), updated_at: zhaoDaysAgo(6) },
  { user: 'zhaofilm', type: 'movie', index: 12, status: 'done', created_at: zhaoDaysAgo(4), updated_at: zhaoDaysAgo(4) },
  { user: 'zhaofilm', type: 'movie', index: 9, status: 'doing', created_at: zhaoDaysAgo(1), updated_at: zhaoDaysAgo(0) },
  { user: 'zhaofilm', type: 'book', index: 9, status: 'wish', created_at: zhaoDaysAgo(2), updated_at: zhaoDaysAgo(2) }
];

/** 收藏数据：为用户 2/3/4 各准备电影与图书收藏 */
const ZHAO_FAVORITES = [
  { user: 'zhaomovie', type: 'movie', index: 1, created_at: zhaoDaysAgo(6) },
  { user: 'zhaomovie', type: 'movie', index: 8, created_at: zhaoDaysAgo(5) },
  { user: 'zhaomovie', type: 'book', index: 3, created_at: zhaoDaysAgo(4) },
  { user: 'zhaobook', type: 'book', index: 1, created_at: zhaoDaysAgo(5) },
  { user: 'zhaobook', type: 'book', index: 16, created_at: zhaoDaysAgo(3) },
  { user: 'zhaobook', type: 'movie', index: 2, created_at: zhaoDaysAgo(2) },
  { user: 'zhaofilm', type: 'movie', index: 6, created_at: zhaoDaysAgo(2) },
  { user: 'zhaofilm', type: 'movie', index: 12, created_at: zhaoDaysAgo(1) }
];

module.exports = { ZHAO_MOVIES, ZHAO_BOOKS, ZHAO_USERS, ZHAO_REVIEWS, ZHAO_MARKS, ZHAO_FAVORITES };
