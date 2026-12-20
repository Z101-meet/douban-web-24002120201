/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_group.js
 * 创建时间：2026-12-18  最后修改：2026-12-20
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：小组频道讨论流、分类筛选、分页、我的小组讨论列表与喜欢加入小组交互
 */

const zhaoGroupState = { page: 1, size: 10, pages: 1, category: '全部', welcomeCategory: '兴趣', minePage: 1, joined: new Set(), liked: new Set() };

const ZHAO_GROUP_TOPICS = [
  { id: 1, title: '人在稳定无压力的环境里真的会越来越成熟，成长超级大！', excerpt: '关于一本文科生如何找一份稳定无压力的工作之经验分享。经验适用于还不太了解工作的应届生们和职场菜鸟，根据个人经历总结。', group: '『内在力量』研究中心小组', time: '刚刚', likes: 457, category: '职场', image: '' },
  { id: 2, title: '南京看展｜朝天宫的宝贝们（拜访江苏十三太保之一）', excerpt: '江苏很有意思，南京博物院资格老、级别高、去的人多。而朝天宫和南京市博物馆一体两面，其实也很值得去。', group: '不约展 不自拍 的看展览小组', time: '昨天17:55', likes: 47, category: '艺术', image: 'images/group/topic-gr-02.jpg' },
  { id: 3, title: '知道东营的长耳猫神树，但不知道一次能看到17只！', excerpt: '上周末在东营拜访了长耳猫神树。当天风略大，猫们都一起在树上歇脚，大松果和树融为一体。', group: '猫猫观察日记小组', time: '昨天16:32', likes: 131, category: '宠物', image: '' },
  { id: 4, title: '把家里闲置的旧物重新整理后，房间终于能呼吸了', excerpt: '从书架和抽屉开始，不追求一步到位，每天整理一个小区域，记录一下最近一周的变化。', group: '极简生活实践小组', time: '12月17日', likes: 89, category: '家居', image: '' },
  { id: 5, title: '一人食也可以认真做饭：本周晚餐记录', excerpt: '工作再忙也想给自己留一顿热饭，分享几道三十分钟内可以完成的家常菜。', group: '下厨房一日三餐小组', time: '12月17日', likes: 76, category: '美食', image: '' },
  { id: 6, title: '今年读到的几本好书，适合在冬夜慢慢看', excerpt: '有小说，也有社会学和非虚构。每本都附上简短阅读感受，欢迎交换你的年度书单。', group: '豆瓣阅读交流会', time: '12月16日', likes: 204, category: '书影音', image: '' },
  { id: 7, title: '第一次做手工皮包，从裁皮到缝线的完整记录', excerpt: '工具没有想象中复杂，最难的是保持针脚一致。把踩过的坑和尺寸图都整理在正文里。', group: '手工爱好者', time: '12月16日', likes: 318, category: '兴趣', image: 'images/group/group-gr-01.jpg' },
  { id: 8, title: '看电影时你会在意票房和排片吗？', excerpt: '从最近几部新片聊起，票房、口碑和真正喜欢之间到底有什么关系。', group: '电影票房', time: '12月15日', likes: 156, category: '追剧', image: 'images/group/group-gr-02.jpg' },
  { id: 9, title: '学习语言第三百天：如何度过最想放弃的阶段', excerpt: '不再追求每天很长时间，而是把输入和输出变成固定的小习惯。', group: '语言学习互助小组', time: '12月15日', likes: 98, category: '学习', image: '' },
  { id: 10, title: '城市散步时拍到的一片云，想看看你们的天空', excerpt: '不需要专业设备，手机也可以记录光线和天气。欢迎附上拍摄城市。', group: '我的城市拍给你看', time: '12月14日', likes: 267, category: '生活', image: 'images/group/group-gr-03.jpg' },
  { id: 11, title: '新手养狗第一个月，最需要准备的其实不是用品', excerpt: '规律作息、耐心和安全边界比堆满用品更重要，记录一些实际经验。', group: '养狗俱乐部', time: '12月14日', likes: 143, category: '宠物', image: 'images/group/group-gr-08.jpg' },
  { id: 12, title: '工作后怎样重新建立稳定的运动习惯', excerpt: '从每周两次二十分钟开始，不追求强度，先让身体适应节奏。', group: '轻量运动打卡小组', time: '12月13日', likes: 65, category: '体育运动', image: '' },
  { id: 13, title: '分享我在杭州菜市场过一天的方式', excerpt: '早市、文二菜场、早吃饭、豆腐脑、咸豆浆、拌面、小笼包、煎饼、油条、茶叶蛋、牛肉粉丝汤应有尽有，先把早饭吃饱了。', group: '来把周末过好才算是正经事小组', time: '12-11', likes: 115, category: '生活', image: 'images/group/group-gr-03.jpg' },
  { id: 14, title: '玩雪的快乐小鸟们', excerpt: '去年的大雪后遛到奥森北园，抬头麻雀成群在雪地和苇草丛里追逐，原来小鸟和人类一样喜欢雪。', group: '来自豆瓣鸟组小组', time: '12-11', likes: 80, category: '宠物', image: 'images/group/topic-gr-02.jpg' },
  { id: 15, title: '在家简单拍出璀璨银河', excerpt: '一块黑绒布加一盏小灯，用锡纸做背景，手机也能拍出星空的层次感。', group: '来自无用美学小组', time: '12-11', likes: 6933, category: '艺术', image: 'images/group/group-gr-06.jpg' },
  { id: 16, title: '北京初雪后的家', excerpt: '有娃后的家虽然已经不再完美了，但下雪天还是值得好好记录一下。', group: '请来参观我的房间小组', time: '12-11', likes: 522, category: '家居', image: 'images/group/group-gr-04.jpg' },
  { id: 17, title: '冬天最想煮的一锅汤', excerpt: '萝卜、玉米和排骨慢慢炖，厨房里有热气，整个屋子都暖和起来。', group: '下厨房一日三餐小组', time: '12-11', likes: 138, category: '美食', image: '' },
  { id: 18, title: '周末去了一趟旧书店', excerpt: '在旧书里翻到上一位读者留下的批注，像是和陌生人隔空聊了几句。', group: '豆瓣书店小组', time: '12-10', likes: 96, category: '书影音', image: '' },
  { id: 19, title: '第一次跑完半程马拉松', excerpt: '训练了三个月，最后五公里全靠路边加油声撑下来，冲线那一刻很想哭。', group: '轻量运动打卡小组', time: '12-10', likes: 187, category: '体育运动', image: '' },
  { id: 20, title: '工位改造前后对比', excerpt: '加了一盏台灯、一块桌垫和两盆绿植，坐下工作的心情都变好了。', group: '打工人办公室小组', time: '12-10', likes: 74, category: '职场', image: '' },
  { id: 21, title: '年终总结：今年学会的三件事', excerpt: '不再硬撑、按时吃饭、允许自己慢一点，今年最大的收获是和自己和解。', group: '『内在力量』研究中心小组', time: '12-09', likes: 312, category: '学习', image: '' },
  { id: 22, title: '小区里的流浪猫有了新家', excerpt: '给它搭了个纸箱小屋，放了旧毛衣，物业也同意保留，现在它每天准时来吃饭。', group: '猫猫观察日记小组', time: '12-09', likes: 265, category: '宠物', image: 'images/group/group-gr-08.jpg' },
  { id: 23, title: '用旧毛衣改了一个抱枕', excerpt: '拆线、裁剪、缝合，三个晚上做完，放在沙发上完全看不出是旧衣服。', group: '手工爱好者', time: '12-09', likes: 143, category: '兴趣', image: '' },
  { id: 24, title: '深夜食堂：深夜的一碗面', excerpt: '加班回家煮一碗清汤面，加个蛋和几片青菜，吃完就能好好睡觉了。', group: '深夜食堂小组', time: '12-08', likes: 58, category: '美食', image: '' }
];

const ZHAO_GROUP_RANKS = [
  { name: '手工爱好者', members: '323975 个爱DIY', icon: 'images/group/group-gr-01.jpg', category: '兴趣' },
  { name: '电影票房', members: '251157 个票友', icon: 'images/group/group-gr-02.jpg', category: '追剧' },
  { name: '我的城市拍给你看', members: '111183 个小可爱', icon: 'images/group/group-gr-03.jpg', category: '生活' },
  { name: '演员职场观察', members: '9106 个成员', icon: 'images/group/group-gr-04.jpg', category: '职场' },
  { name: '恋爱兄妹season2', members: '3916 个中立系', icon: 'images/group/group-gr-05.jpg', category: '追剧' },
  { name: '无用美学', members: '283778 个你无用的样子真好看', icon: 'images/group/group-gr-06.jpg', category: '艺术' },
  { name: '原生家庭讨论组', members: '9745 个成员', icon: 'images/group/group-gr-07.jpg', category: '情感' },
  { name: '养狗俱乐部', members: '1795 个饲养员', icon: 'images/group/group-gr-08.jpg', category: '宠物' }
];

/* 我的小组讨论：按原站“标题 / 回复数 / 时间 / 小组”四列展示 */
const ZHAO_GROUP_MINE_SIZE = 20;
const ZHAO_GROUP_MINE = [
  { title: '没起床', replies: 4, time: '8分钟前' },
  { title: '两个人如果这样，也是可以走下去的。', replies: 34, time: '今天02:13' },
  { title: '拉黑，对让自己不开心的', replies: 10, time: '昨天23:27' },
  { title: '千里冰封，万里雪飘。南国落雪，山河静缓。', replies: 2, time: '昨天16:58' },
  { title: '打牌的乐趣是输钱', replies: 6, time: '昨天12:04' },
  { title: '😳', replies: 46, time: '昨天10:14' },
  { title: '续订', replies: 12, time: '昨天08:54' },
  { title: '大家都用上AI了吗？', replies: 33, time: '12-18' },
  { title: '黄叶村', replies: 4, time: '12-18' },
  { title: '一排鸭溜溜', replies: 16, time: '12-18' },
  { title: '梦里思父亲，视频望老母', replies: 9, time: '12-18' },
  { title: '好不容易出了个门', replies: 4, time: '12-18' },
  { title: '我家猫咪儿', replies: 2, time: '12-18' },
  { title: '做个梦，我的小院', replies: 28, time: '12-18' },
  { title: '出去转了一圈回来。', replies: 15, time: '12-18' },
  { title: '白寺村的风景值得一去，我差点要在那租房养老了', replies: 10, time: '12-18' },
  { title: '相亲的人', replies: 2, time: '12-18' },
  { title: '我也服了我自己', replies: 3, time: '12-18' },
  { title: '未婚、已婚', replies: 1, time: '12-18' },
  { title: '秘密花园2026丝袜大赛开启', replies: 7, time: '12-17' },
  { title: '最近豆瓣看到很多找聊天搭子', replies: 25, time: '12-17' },
  { title: '今天降温了，你们那里多少度', replies: 18, time: '12-17' },
  { title: '有没有人和我一样喜欢下雨天', replies: 12, time: '12-17' },
  { title: '第一次自己包饺子，卖相不太行', replies: 9, time: '12-17' },
  { title: '同事说我太安静了', replies: 21, time: '12-17' },
  { title: '推荐一部最近看完很喜欢的剧', replies: 30, time: '12-16' },
  { title: '搬家第三次，终于有了自己的小书房', replies: 14, time: '12-16' },
  { title: '早上六点的城市是什么样子', replies: 7, time: '12-16' },
  { title: '关于要不要养一只猫的纠结', replies: 27, time: '12-16' },
  { title: '你们会给自己买花吗', replies: 16, time: '12-16' },
  { title: '一个人去看电影是什么体验', replies: 19, time: '12-16' },
  { title: '妈妈学会用手机支付了', replies: 11, time: '12-15' },
  { title: '周末把阳台重新收拾了一遍', replies: 8, time: '12-15' },
  { title: '突然发现自己已经很久没发朋友圈', replies: 23, time: '12-15' },
  { title: '今年的第一场雪，拍到了', replies: 13, time: '12-15' },
  { title: '有没有低成本又能坚持的爱好', replies: 31, time: '12-15' },
  { title: '和老朋友见面，聊了整整五个小时', replies: 10, time: '12-14' },
  { title: '下班路上的天空特别好看', replies: 6, time: '12-14' },
  { title: '正在戒掉熬夜，第六天打卡', replies: 22, time: '12-14' }
];

function zhaoRenderGroupMine() {
  const zhaoKeyword = zhaoGroupKeyword();
  const zhaoList = ZHAO_GROUP_MINE.filter((zhaoItem) => !zhaoKeyword || zhaoItem.title.toLowerCase().includes(zhaoKeyword));
  const zhaoSize = ZHAO_GROUP_MINE_SIZE;
  const zhaoPages = Math.max(1, Math.ceil(zhaoList.length / zhaoSize));
  zhaoGroupState.minePage = Math.min(zhaoGroupState.minePage, zhaoPages);
  const zhaoStart = (zhaoGroupState.minePage - 1) * zhaoSize;
  const zhaoPageItems = zhaoList.slice(zhaoStart, zhaoStart + zhaoSize);
  document.getElementById('zhao_group_mine_list').innerHTML = zhaoPageItems.length
    ? zhaoPageItems.map((zhaoItem) => `
      <a class="zhao_group_mine_row" href="group.html?view=explore">
        <b>${zhaoEscape(zhaoItem.title)}</b>
        <span>${zhaoItem.replies}回复</span>
        <time>${zhaoItem.time}</time>
        <em>七十年代</em>
      </a>`).join('')
    : '<div class="zhao_empty">没有匹配的讨论</div>';
  document.getElementById('zhao_group_mine_pagination').innerHTML = `
    <button type="button" class="zhao_group_mine_prev" data-mine-page="prev" ${zhaoGroupState.minePage === 1 ? 'disabled' : ''}>&lt;前页</button>
    <button type="button" class="is_current" data-mine-page="${zhaoGroupState.minePage}">${zhaoGroupState.minePage}</button>
    ${zhaoPages > 1 ? '<span class="zhao_group_mine_more">...</span>' : ''}
    <button type="button" class="zhao_group_mine_next" data-mine-page="next" ${zhaoGroupState.minePage === zhaoPages ? 'disabled' : ''}>后页&gt;</button>`;
}

/* 热门小组：两列卡片，含成员数与简介 */
const ZHAO_GROUP_HOT_LIST = [
  { name: '电影票房', members: '251236 个票友 在此聚集', icon: 'images/group/group-gr-02.jpg', desc: '电影票房豆瓣小组 2019 开始实施组规：1 回答叙事问题（10 字以上）2 禁发无内容帖 3 有一定观影量，评分数（30 部及以上）…' },
  { name: '漫威', members: '91375 个成员 在此聚集', icon: 'images/group/group-gr-04.jpg', desc: '本组是由豆瓣官方创建的漫威影迷交流小组，欢迎讨论所有关于漫威的话题。本组不允许灌水、刷屏、征友与广告。' },
  { name: '狂爱TVB', members: '87381 个TvbBby 在此聚集', icon: 'images/group/welcome-gr-04.jpg', desc: '为保护小组良性发展，请注意遵守以下规则：禁止创建微信群和广告；严禁时政；禁止讨论政治相关话题。' },
  { name: '同辈压力研究中心', members: '243883 个成员 在此聚集', icon: 'images/group/group-gr-07.jpg', desc: '本组主题为“同辈压力”，不是“学业咨询”，不是“心理咨询”，欢迎分享你的同辈压力故事与应对办法。' },
  { name: '最近在图书馆借到哪些好书', members: '45249 个书虫 在此聚集', icon: 'images/group/welcome-gr-03.jpg', desc: '图书是肝胆相照的朋友，去图书馆借书是一种朴素的选择！欢迎晒晒你的借书单，也欢迎推荐好书。' },
  { name: '我有一个小小的怒点/爽点', members: '2008 个成员 在此聚集', icon: 'images/group/group-gr-06.jpg', desc: '欢迎分享“爽点”，也欢迎用小小的“怒点”提醒别人。小组成员多一点耐心与善意，少一点戾气。' },
  { name: '请舒适地生活吧', members: '32492 个成员 在此聚集', icon: 'images/group/welcome-gr-02.jpg', desc: '本组是一个关注身心健康的小角落，讨论饮食营养、吃好睡好、借力书籍、运动康复、拉伸与冥想。' },
  { name: '丧心病狂攒钱小组', members: '663904 个存钱罐 在此聚集', icon: 'images/group/group-gr-05.jpg', desc: '小组目标：净当豆瓣第一理财攒钱小组！组名有点夸张，但组员都很热爱攒钱，欢迎分享你的存钱方法。' },
  { name: '演员职场观察', members: '9106 个成员 在此聚集', icon: 'images/group/group-gr-04.jpg', desc: '关注演员的职场状态与作品表现，理性讨论，不拉踩、不引战，欢迎长期观察与记录。' },
  { name: '无用美学', members: '283778 个成员 在此聚集', icon: 'images/group/group-gr-06.jpg', desc: '你无用的样子真好看。分享那些“没有用但很可爱”的瞬间与图片，本组以晾晒生活日常为准。' },
  { name: '养狗俱乐部', members: '1795 个饲养员 在此聚集', icon: 'images/group/group-gr-08.jpg', desc: '记录养狗的日常经验与问题，科学喂养、文明遛狗，欢迎分享你家狗子的故事与照片。' },
  { name: '手工爱好者', members: '323975 个爱DIY 在此聚集', icon: 'images/group/group-gr-01.jpg', desc: '从针线、皮革到木工，欢迎展示你的手工作品与制作过程，也可以互相交换工具与材料经验。' }
];

function zhaoRenderGroupHot() {
  const zhaoList = ZHAO_GROUP_HOT_LIST.filter((zhaoGroup) => zhaoGroupMatches(zhaoGroup.name, zhaoGroup.members));
  document.getElementById('zhao_group_hot_list').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoGroup) => {
      const zhaoJoined = zhaoGroupState.joined.has(zhaoGroup.name);
      return `
        <article class="zhao_group_hot_card">
          <img src="${zhaoGroup.icon}" alt="${zhaoEscape(zhaoGroup.name)}图标" loading="lazy">
          <div>
            <a class="zhao_group_hot_name" href="${zhaoGroupLink(zhaoGroup.name)}">${zhaoEscape(zhaoGroup.name)}</a>
            <p class="zhao_group_hot_members">${zhaoGroup.members}</p>
            <p class="zhao_group_hot_desc">${zhaoEscape(zhaoGroup.desc)}</p>
            <button class="zhao_group_hot_join${zhaoJoined ? ' is_joined' : ''}" type="button" data-hot-join="${zhaoEscape(zhaoGroup.name)}">${zhaoJoined ? '已加入' : '+加入小组'}</button>
          </div>
        </article>`;
    }).join('')
    : '<div class="zhao_empty">没有匹配的小组</div>';
}

function zhaoGroupKeyword() {
  return (new URLSearchParams(window.location.search).get('kw') || '').trim().toLowerCase();
}

function zhaoGroupMatches(zhaoTitle, zhaoGroup) {
  const zhaoKeyword = zhaoGroupKeyword();
  return !zhaoKeyword || `${zhaoTitle}${zhaoGroup}`.toLowerCase().includes(zhaoKeyword);
}

function zhaoGroupLink(zhaoKeyword) {
  return `group.html?kw=${encodeURIComponent(zhaoKeyword)}`;
}

function zhaoGroupTopicHtml(zhaoTopic) {
  const zhaoLiked = zhaoGroupState.liked.has(zhaoTopic.id);
  return `
    <article class="zhao_group_topic">
      <button class="zhao_group_like${zhaoLiked ? ' is_liked' : ''}" type="button" data-like="${zhaoTopic.id}" aria-label="喜欢这条讨论">
        <b>${zhaoTopic.likes + (zhaoLiked ? 1 : 0)}</b><span>喜欢</span>
      </button>
      <div class="zhao_group_topic_body">
        <a class="zhao_group_topic_title" href="${zhaoGroupLink(zhaoTopic.title)}"><h3>${zhaoEscape(zhaoTopic.title)}</h3></a>
        <div class="zhao_group_topic_excerpt">
          ${zhaoTopic.image ? `<img src="${zhaoTopic.image}" alt="讨论配图" loading="lazy">` : ''}
          <p>${zhaoEscape(zhaoTopic.excerpt)}</p>
        </div>
        <div class="zhao_group_topic_meta"><a href="${zhaoGroupLink(zhaoTopic.group)}">来自 ${zhaoEscape(zhaoTopic.group)}</a><time>${zhaoTopic.time}</time></div>
      </div>
    </article>`;
}

function zhaoRenderGroupTopics() {
  const zhaoList = ZHAO_GROUP_TOPICS.filter((zhaoTopic) => (zhaoGroupState.category === '全部' || zhaoTopic.category === zhaoGroupState.category) && zhaoGroupMatches(zhaoTopic.title, zhaoTopic.group));
  const zhaoPages = Math.max(1, Math.ceil(zhaoList.length / zhaoGroupState.size));
  zhaoGroupState.page = Math.min(zhaoGroupState.page, zhaoPages);
  zhaoGroupState.pages = zhaoPages;
  const zhaoStart = (zhaoGroupState.page - 1) * zhaoGroupState.size;
  const zhaoPageItems = zhaoList.slice(zhaoStart, zhaoStart + zhaoGroupState.size);
  document.getElementById('zhao_topic_list').innerHTML = zhaoPageItems.length
    ? zhaoPageItems.map(zhaoGroupTopicHtml).join('')
    : '<div class="zhao_empty">没有匹配的讨论</div>';
  document.getElementById('zhao_group_pagination').innerHTML = `
    <button type="button" data-group-page="prev" ${zhaoGroupState.page === 1 ? 'disabled' : ''}>&lt;前页</button>
    ${Array.from({ length: zhaoPages }, (zhaoItem, zhaoIndex) => `<button class="${zhaoIndex + 1 === zhaoGroupState.page ? 'is_current' : ''}" type="button" data-group-page="${zhaoIndex + 1}">${zhaoIndex + 1}</button>`).join('')}
    <button type="button" data-group-page="next" ${zhaoGroupState.page === zhaoPages ? 'disabled' : ''}>后页&gt;</button>`;
}

function zhaoRenderGroupRanks() {
  const zhaoList = ZHAO_GROUP_RANKS.filter((zhaoGroup) => zhaoGroupMatches(zhaoGroup.name, zhaoGroup.members));
  document.getElementById('zhao_group_rank_list').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoGroup) => {
      const zhaoOriginalIndex = ZHAO_GROUP_RANKS.indexOf(zhaoGroup) + 1;
      const zhaoJoined = zhaoGroupState.joined.has(zhaoGroup.name);
      return `
        <article class="zhao_group_rank_item">
          <img src="${zhaoGroup.icon}" alt="${zhaoEscape(zhaoGroup.name)}图标" loading="lazy">
          <div><a href="${zhaoGroupLink(zhaoGroup.name)}">${zhaoOriginalIndex}. ${zhaoEscape(zhaoGroup.name)}</a><p>${zhaoGroup.members}<button class="${zhaoJoined ? 'is_joined' : ''}" type="button" data-join="${zhaoEscape(zhaoGroup.name)}">${zhaoJoined ? '已加入' : '+加入小组'}</button></p></div>
        </article>`;
    }).join('')
    : '<div class="zhao_empty">没有匹配的小组</div>';
}

const ZHAO_GROUP_WELCOME = [
  { name: '我们喜欢逛公园', members: '136685 个公园人', category: '兴趣', icon: 'images/group/welcome-gr-01.jpg' },
  { name: '种花种草', members: '251081 个成员', category: '兴趣', icon: 'images/group/welcome-gr-02.jpg' },
  { name: '书法', members: '190630 个成员', category: '兴趣', icon: 'images/group/welcome-gr-03.jpg' },
  { name: '像植物一样温柔', members: '12364 个成员', category: '兴趣', icon: 'images/group/welcome-gr-04.jpg' },
  { name: '村庄爱好者', members: '82016 个村民', category: '兴趣', icon: 'images/group/welcome-gr-05.jpg' },
  { name: '健康生活俱乐部', members: '86520 个成员', category: '生活', icon: 'images/group/welcome-gr-02.jpg' },
  { name: '养狗俱乐部', members: '1795 个饲养员', category: '生活', icon: 'images/group/group-gr-08.jpg' },
  { name: '二手好物交换', members: '56210 个成员', category: '购物', icon: 'images/group/welcome-gr-05.jpg' },
  { name: '淘宝购物分享', members: '90318 个成员', category: '购物', icon: 'images/group/welcome-gr-04.jpg' },
  { name: '职场成长研究所', members: '34208 个成员', category: '社会', icon: 'images/group/welcome-gr-01.jpg' },
  { name: '城市租房互助', members: '28761 个成员', category: '社会', icon: 'images/group/welcome-gr-05.jpg' },
  { name: '无用美学', members: '283778 个你无用的样子真好看', category: '艺术', icon: 'images/group/group-gr-06.jpg' },
  { name: '手工爱好者', members: '323975 个爱DIY', category: '艺术', icon: 'images/group/group-gr-01.jpg' },
  { name: '人文社科读书会', members: '45720 个成员', category: '学术', icon: 'images/group/welcome-gr-03.jpg' },
  { name: '科学自然观察', members: '19862 个成员', category: '学术', icon: 'images/group/welcome-gr-02.jpg' },
  { name: '原生家庭讨论组', members: '9745 个成员', category: '情感', icon: 'images/group/group-gr-07.jpg' },
  { name: '恋爱兄妹season2', members: '3916 个中立系', category: '情感', icon: 'images/group/group-gr-05.jpg' },
  { name: '闲聊废话小组', members: '62180 个成员', category: '闲聊', icon: 'images/group/welcome-gr-01.jpg' },
  { name: '今日笑话分享', members: '38640 个成员', category: '闲聊', icon: 'images/group/welcome-gr-04.jpg' }
];

function zhaoRenderGroupWelcome() {
  const zhaoKeyword = zhaoGroupKeyword();
  const zhaoList = ZHAO_GROUP_WELCOME.filter((zhaoGroup) => (zhaoKeyword || zhaoGroup.category === zhaoGroupState.welcomeCategory) && zhaoGroupMatches(zhaoGroup.name, zhaoGroup.members));
  document.getElementById('zhao_group_welcome_grid').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoGroup) => {
      const zhaoJoined = zhaoGroupState.joined.has(zhaoGroup.name);
      return `
        <article class="zhao_group_welcome_card">
          <img src="${zhaoGroup.icon}" alt="${zhaoEscape(zhaoGroup.name)}图标">
          <div><h3>${zhaoEscape(zhaoGroup.name)}</h3><p>${zhaoGroup.members}</p><button class="${zhaoJoined ? 'is_joined' : ''}" type="button" data-welcome-join="${zhaoEscape(zhaoGroup.name)}">${zhaoJoined ? '已加入' : '+加入小组'}</button></div>
        </article>`;
    }).join('')
    : '<div class="zhao_empty">没有匹配的推荐小组</div>';
  const zhaoCount = ZHAO_GROUP_WELCOME.filter((zhaoGroup) => zhaoGroupState.joined.has(zhaoGroup.name)).length;
  document.getElementById('zhao_group_joined_count').textContent = `已加入${zhaoCount}个小组`;
  const zhaoFinish = document.getElementById('zhao_group_finish');
  zhaoFinish.disabled = zhaoCount === 0;
}

document.addEventListener('DOMContentLoaded', () => {
  if (ZHAO_PAGE !== 'group') {
    return;
  }
  const zhaoView = new URLSearchParams(window.location.search).get('view');
  const zhaoIsExplore = zhaoView === 'explore';
  const zhaoIsMine = zhaoView === 'mine';
  const zhaoIsHot = zhaoView === 'hot';
  document.getElementById('zhao_group_welcome').hidden = zhaoIsExplore || zhaoIsMine || zhaoIsHot;
  document.getElementById('zhao_group_explore').hidden = !zhaoIsExplore;
  document.getElementById('zhao_group_mine').hidden = !zhaoIsMine;
  document.getElementById('zhao_group_hot').hidden = !zhaoIsHot;
  zhaoRenderGroupWelcome();
  zhaoRenderGroupTopics();
  zhaoRenderGroupRanks();
  zhaoRenderGroupMine();
  zhaoRenderGroupHot();
  document.getElementById('zhao_group_category_links').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-group-category]');
    if (!zhaoButton) {
      return;
    }
    zhaoGroupState.category = zhaoButton.dataset.groupCategory;
    zhaoGroupState.page = 1;
    document.querySelectorAll('[data-group-category]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderGroupTopics();
  });
  document.getElementById('zhao_topic_list').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-like]');
    if (!zhaoButton) {
      return;
    }
    const zhaoId = Number(zhaoButton.dataset.like);
    zhaoGroupState.liked.has(zhaoId) ? zhaoGroupState.liked.delete(zhaoId) : zhaoGroupState.liked.add(zhaoId);
    zhaoRenderGroupTopics();
  });
  document.getElementById('zhao_group_pagination').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-group-page]');
    if (!zhaoButton || zhaoButton.disabled) {
      return;
    }
    const zhaoValue = zhaoButton.dataset.groupPage;
    zhaoGroupState.page = zhaoValue === 'next'
      ? Math.min(zhaoGroupState.pages, zhaoGroupState.page + 1)
      : zhaoValue === 'prev'
        ? Math.max(1, zhaoGroupState.page - 1)
        : Number(zhaoValue);
    zhaoRenderGroupTopics();
    document.querySelector('.zhao_group_discussions').scrollIntoView({ block: 'start' });
  });
  document.getElementById('zhao_group_rank_list').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-join]');
    if (!zhaoButton) {
      return;
    }
    const zhaoName = zhaoButton.dataset.join;
    zhaoGroupState.joined.has(zhaoName) ? zhaoGroupState.joined.delete(zhaoName) : zhaoGroupState.joined.add(zhaoName);
    zhaoRenderGroupRanks();
    zhaoToast(zhaoGroupState.joined.has(zhaoName) ? `已加入${zhaoName}（演示）` : `已退出${zhaoName}（演示）`);
    zhaoRenderGroupWelcome();
  });
  document.getElementById('zhao_group_welcome_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-welcome-category]');
    if (!zhaoButton) {
      return;
    }
    zhaoGroupState.welcomeCategory = zhaoButton.dataset.welcomeCategory;
    document.querySelectorAll('[data-welcome-category]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderGroupWelcome();
  });
  document.getElementById('zhao_group_welcome_grid').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-welcome-join]');
    if (!zhaoButton) {
      return;
    }
    const zhaoName = zhaoButton.dataset.welcomeJoin;
    zhaoGroupState.joined.has(zhaoName) ? zhaoGroupState.joined.delete(zhaoName) : zhaoGroupState.joined.add(zhaoName);
    zhaoRenderGroupWelcome();
    zhaoRenderGroupRanks();
  });
  document.getElementById('zhao_group_finish').addEventListener('click', () => {
    window.location.href = 'group.html?view=mine';
  });
  document.getElementById('zhao_group_hot_list').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-hot-join]');
    if (!zhaoButton) {
      return;
    }
    const zhaoName = zhaoButton.dataset.hotJoin;
    zhaoGroupState.joined.has(zhaoName) ? zhaoGroupState.joined.delete(zhaoName) : zhaoGroupState.joined.add(zhaoName);
    zhaoRenderGroupHot();
    zhaoToast(zhaoGroupState.joined.has(zhaoName) ? `已加入${zhaoName}（演示）` : `已退出${zhaoName}（演示）`);
  });
  document.getElementById('zhao_group_mine_pagination').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-mine-page]');
    if (!zhaoButton || zhaoButton.disabled) {
      return;
    }
    const zhaoValue = zhaoButton.dataset.minePage;
    const zhaoPages = Math.max(1, Math.ceil(ZHAO_GROUP_MINE.length / ZHAO_GROUP_MINE_SIZE));
    zhaoGroupState.minePage = zhaoValue === 'next'
      ? Math.min(zhaoPages, zhaoGroupState.minePage + 1)
      : zhaoValue === 'prev'
        ? Math.max(1, zhaoGroupState.minePage - 1)
        : Number(zhaoValue);
    zhaoRenderGroupMine();
  });
});
