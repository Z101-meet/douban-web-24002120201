/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_read.js
 * 创建时间：2026-12-18  最后修改：2026-12-18
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：豆瓣阅读首页各榜单渲染、分类筛选、搜索、换一组与导航交互
 */

const zhaoReadState = { genre: '全部', guessOffset: 0, banner: 0 };

const ZHAO_READ_BOOKS = [
  { id: 'b1', title: '风吹草动', author: '任平生', cover: 'images/read/book-rd-01.jpg', genres: ['熟男熟女', '职场'], desc: '在风平浪静的生活里，重新遇见让自己心动的人。', tags: ['言情', '相爱相杀'] },
  { id: 'b2', title: '轻意', author: '没有羊毛', cover: 'images/read/book-rd-02.jpg', genres: ['破镜重圆', '年上'], desc: '久别重逢之后，他们终于学会认真对待彼此。', tags: ['现代言情', '破镜重圆'] },
  { id: 'b3', title: '存真1930', author: '陈之遥', cover: 'images/read/book-rd-03.jpg', genres: ['社会派', '职场'], desc: '回到风云变幻的年代，寻找被时间留下的真相。', tags: ['年代', '悬疑'] },
  { id: 'b4', title: '春夜宫词', author: '轻轻扬', cover: 'images/read/book-rd-04.jpg', genres: ['青梅竹马', '暗恋'], desc: '宫墙深深，少年相识的两个人走向不同命运。', tags: ['古代言情', '宫廷'] },
  { id: 'b5', title: '泥菩萨', author: '周板娘', cover: 'images/read/book-rd-05.jpg', genres: ['先婚后爱', '熟男熟女'], desc: '婚姻从一场约定开始，却在相处中逐渐失控。', tags: ['婚姻', '成长'] },
  { id: 'b6', title: '周二下午谁没来', author: '献玉', cover: 'images/read/book-rd-06.jpg', genres: ['悬疑', '社会派'], desc: '一个普通的周二下午，所有人的不在场证明都被重写。', tags: ['悬疑', '推理'] },
  { id: 'b7', title: '如嫣', author: '时夏天', cover: 'images/read/book-rd-07.jpg', genres: ['暗恋', '青梅竹马'], desc: '那些没有说出口的喜欢，在多年后终于有了回应。', tags: ['言情', '暗恋'] },
  { id: 'b8', title: '老派约会指南', author: '师傅来两斤大米饭', cover: 'images/read/book-rd-08.jpg', genres: ['甜宠', '职场'], desc: '认真吃饭、散步和见面，谈一场不赶时间的恋爱。', tags: ['甜宠', '都市'] },
  { id: 'b9', title: '今天还在分手吗', author: '绿橄榄', cover: 'images/read/book-rd-09.jpg', genres: ['破镜重圆', '甜宠'], desc: '分手这件事说了很久，两个人却始终没有真正离开。', tags: ['欢喜冤家', '破镜重圆'] },
  { id: 'b10', title: '死亡童话', author: '橙子雨', cover: 'images/read/book-rd-10.jpg', genres: ['悬疑', '社会派'], desc: '童话的另一面，是成年人必须面对的谜题。', tags: ['悬疑', '幻想'] },
  { id: 'b11', title: '月老今天也在劝人离婚', author: '葡萄牙律师', cover: 'images/read/book-rd-11.jpg', genres: ['先婚后爱', '甜宠'], desc: '月老改行劝分之后，却遇见了一对越来越相爱的人。', tags: ['幻想', '轻喜剧'] },
  { id: 'b12', title: '三人行必有凶案焉', author: '南山有台', cover: 'images/read/book-rd-12.jpg', genres: ['悬疑', '社会派'], desc: '三个性格迥异的人组成临时搭档，追查连环谜案。', tags: ['推理', '搭档'] },
  { id: 'b13', title: '玩具而已', author: '林子律', cover: 'images/read/book-rd-13.jpg', genres: ['熟男熟女', '职场'], desc: '成年人之间的试探，从来没有表面看起来那么简单。', tags: ['都市', '情感'] },
  { id: 'b14', title: '蜜流心', author: '鹿灵', cover: 'images/read/book-rd-14.jpg', genres: ['甜宠', '校园'], desc: '从校园到城市，甜味藏在他们共同经过的日常里。', tags: ['校园', '甜宠'] },
  { id: 'b16', title: '再会', author: '十一', cover: 'images/read/book-rd-16.jpg', genres: ['破镜重圆'], desc: '他希望从此与她的每次再会，都会带来些改变。', tags: ['女性', '职场女性'] },
  { id: 'b17', title: '高质量伴侣', author: '阿船', cover: 'images/read/book-rd-17.jpg', genres: ['先婚后爱'], desc: '老高，你要老婆不要？', tags: ['言情', '现代言情'] },
  { id: 'b18', title: '锋芒过境', author: '叶不洗', cover: 'images/read/book-rd-18.jpg', genres: ['破镜重圆'], desc: '爱上彼此，是我们为悲剧付出的代价。', tags: ['言情', '现代言情'] },
  { id: 'b19', title: '我的小狗', author: '山水郎', cover: 'images/read/book-rd-19.jpg', genres: ['校园'], desc: '通往 B612 星球的童话。', tags: ['幻想', '幻想言情'] },
  { id: 'b20', title: '婚姻预言家', author: '末末', cover: 'images/read/book-rd-20.jpg', genres: ['先婚后爱'], desc: '你会和一个叫「张伟」的男人结婚，白头偕老。', tags: ['言情', '幻想言情'] },
  { id: 'b21', title: '心头肉', author: '三娘', cover: 'images/read/book-rd-21.jpg', genres: ['悬疑', '社会派'], desc: '你成为我孩子的第一刻起，我将用我的一切去爱你。', tags: ['悬疑', '社会派'] },
  { id: 'b22', title: '失去名字的人', author: '你也是粥', cover: 'images/read/book-rd-22.jpg', genres: ['悬疑', '社会派'], desc: '他们以为一切都结束了，殊不知死亡盛宴才正式开始。', tags: ['悬疑', '社会派'] },
  { id: 'b23', title: '离恨烟', author: '烟花云城', cover: 'images/read/book-rd-23.jpg', genres: ['悬疑'], desc: '一入侯门深似海，错付良人，重生归来！', tags: ['悬疑', '古风悬疑'] },
  { id: 'b24', title: '九嫁年长的恋人', author: '琉璃钟响', cover: 'images/read/book-rd-24.jpg', genres: ['悬疑'], desc: '悲观地讲，明天的计划，失控的是他。', tags: ['悬疑', '奇情怪谈'] },
  { id: 'b25', title: '借点阳气吸吸', author: '李子泱', cover: 'images/read/book-rd-25.jpg', genres: ['甜宠'], desc: '你盼时如故，如下的圈子可许不许了。', tags: ['言情', '幻想言情'] },
  { id: 'b26', title: '迷魂墙', author: '汝子牛', cover: 'images/read/book-rd-26.jpg', genres: ['熟男熟女'], desc: '她气质温柔，这么多年来，这辈子的脾气就这么一次要求发脾气。', tags: ['言情', '现代言情'] },
  { id: 'b27', title: '年年有余', author: '十三', cover: 'images/read/book-rd-27.jpg', genres: ['破镜重圆'], desc: '他们离婚了，但还是老同学。', tags: ['言情', '现代言情'] },
  { id: 'b28', title: '爱是骨头里的钉子', author: '闻笙', cover: 'images/read/book-rd-28.jpg', genres: ['暗恋'], desc: '你甚至可以在和谁唯一的城镇，和要和我诉讼的故事。', tags: ['言情', '现代言情'] },
  { id: 'b29', title: '一斛珠', author: '周青', cover: 'images/read/book-rd-29.jpg', genres: ['青梅竹马'], desc: '爱要多用力，才会不朽？', tags: ['言情', '现代言情'] },
  { id: 'b30', title: '不够相爱的我们', author: '花等了', cover: 'images/read/book-rd-30.jpg', genres: ['破镜重圆'], desc: '她和初恋与他同居时分手，彼此称为朋友。', tags: ['言情', '现代言情'] },
  { id: 'b31', title: '三胎我又又又生了两个儿子', author: '边塞', cover: 'images/read/book-rd-31.jpg', genres: ['熟男熟女'], desc: '处于二胎赐福最初待产晨的崩塌，做梦都想有个女儿。过期的愿望，让她意外怀了三胎。', tags: ['女性', '家庭故事'], done: true },
  { id: 'b32', title: '明日安眠', author: '李描香', cover: 'images/read/book-rd-32.jpg', genres: ['悬疑', '社会派'], desc: '从小梦想成为杀手的佛系店老板张烨，走投无路之际，决定做一次真正的杀手。', tags: ['悬疑', '社会派'], done: true },
  { id: 'b33', title: '偏要', author: '廿九', cover: 'images/read/book-rd-33.jpg', genres: ['先婚后爱'], desc: '任听说离开二十三年回归时，从没想过自己有一天会做寡妇。老牛吃嫩草的传闻，嚷嚷川过。', tags: ['言情', '现代言情'], done: true },
  { id: 'b34', title: '赤忱情人', author: '江意', cover: 'images/read/book-rd-34.jpg', genres: ['暗恋'], desc: '起初的讨厌恰似微凉，林诺最初想做的事，她叫着她的名字，是哥哥，青春明媚，敏感的少女心事。', tags: ['言情', '现代言情'], done: true },
  { id: 'b35', title: '天黑请入梦', author: '醉红尘', cover: 'images/read/book-rd-35.jpg', genres: ['悬疑'], desc: '高职、无人看电影、酒店吃饭、十字路口、石头人、七道八道、神秘或恐怖、一纸血书……', tags: ['幻想', '幻想言情'], done: true },
  { id: 'b36', title: '不厌经', author: '西格', cover: 'images/read/book-rd-36.jpg', genres: ['社会派'], desc: '江湖上最惹人恨的细作头子李不厌死于当世大侠温以澜之子，极恶之徒。武林上下无不拍手。', tags: ['悬疑', '社会派'], done: true }
];

const ZHAO_READ_RANKS = [
  { title: '连载榜', note: '签约作品 2 日内有更新，按周热度排行（榜单前 10 作品不重复进入潜力榜）', top: '轻意', topCover: 'images/read/book-rd-02.jpg', list: [['轻意', '言情'], ['存真1930', '悬疑'], ['借点阳气吸吸', '言情'], ['他的黑蝴蝶', '言情'], ['完美婚姻之必要', '言情'], ['借煞', '奇幻'], ['风平浪静', '言情'], ['方小姐的婚事', '女性'], ['有朋自远方来', '言情'], ['掐尖儿', '言情']] },
  { title: '潜力榜', note: '签约作品 2 日内有更新且字数在二万至十万之间，按周阅读时长排序', top: '莺狩', topCover: 'images/read/rank-rd-02.jpg', list: [['莺狩', '言情'], ['金陵金陵', '言情'], ['周二下午谁没来', '悬疑'], ['名不正言不顺', '言情'], ['橙影', '悬疑'], ['当当当我心动时', '言情'], ['高质量伴侣', '言情'], ['有意失控', '言情'], ['凶手也在裁员名单上', '悬疑'], ['我的小狗', '幻想']] },
  { title: '畅销榜(周)', note: '按作品过去 7 天销售总额排序', top: '风吹草动', topCover: 'images/read/book-rd-01.jpg', list: [['风吹草动', '言情'], ['轻意', '言情'], ['上梁不正', '悬疑'], ['存真1930', '悬疑'], ['掐尖儿', '言情'], ['春山鸟', '悬疑'], ['风中来信', '言情'], ['借点阳气吸吸', '言情'], ['方小姐的婚事', '女性'], ['泥菩萨', '言情']] },
  { title: '新人榜', note: '作者在豆瓣阅读平台首次签约的作品，签约时间在 60 天内，且 3 日内有更新，按周阅读时长排序', top: '风平浪静', topCover: '', list: [['风平浪静', '言情'], ['真心这种非标品', '言情'], ['惊破三春大梦', '悬疑'], ['明知故犯', '言情'], ['五千万新娘', '女性'], ['念向有回响', '言情'], ['有意失控', '女性'], ['借绯', '言情'], ['老派约会指南', '言情'], ['配平童话', '言情']] }
];

const ZHAO_READ_RECENT = [
  ['普京：强权有项与帝国…', '4 分钟前', '第四十七章：再等等'],
  ['非黑即白', '5 分钟前', '第二十二章：雪刃'],
  ['月光寄向阳', '18 分钟前', '第 68 章：道歉'],
  ['河海归舟', '24 分钟前', '第四十三章：青白舟归'],
  ['寻常百姓竟 促成国朝…', '10 分钟前', '第 45 章：胡言乱语'],
  ['静默光年', '49 分钟前', '第七十二章：钟'],
  ['一朝锁情', '12 分钟前', '第二十二章：独占红霞'],
  ['齐桓公：霸业将衰', '8 分钟前', '第四十四章：三国'],
  ['国危重开', '10 分钟前', '第四十七章：辽阳新'],
  ['弯弯弯弯', '2 分钟前', '第 38 章：暗哑地哭'],
  ['弦歌定大苍', '19 分钟前', '第六十八章：归晚等'],
  ['心跳平分', '19 分钟前', '第七十一章：隔街另一边'],
  ['南山学道记', '4 分钟前', '第四十三章：血染堂'],
  ['绝代风华', '17 分钟前', '第 22 章：不灭的噪响'],
  ['无色之廊', '3 分钟前', '第五十章：看见黑暗'],
  ['刑侦大案', '2 分钟前', '第九十六章：围猎'],
  ['四两', '3 分钟前', '第 60 章：线头'],
  ['一根刺', '26 分钟前', '第 31 章：长夜'],
  ['春山鸟', '6 分钟前', '第 18 章：旧信'],
  ['风中来信', '9 分钟前', '第 52 章：归途']
];

function zhaoReadById(zhaoIds) {
  return zhaoIds.map((zhaoId) => ZHAO_READ_BOOKS.find((zhaoBook) => zhaoBook.id === zhaoId)).filter(Boolean);
}

function zhaoReadKeyword() {
  return (new URLSearchParams(window.location.search).get('kw') || '').trim().toLowerCase();
}

function zhaoReadMatches(zhaoBook) {
  const zhaoKeyword = zhaoReadKeyword();
  return !zhaoKeyword || `${zhaoBook.title}${zhaoBook.author}${zhaoBook.desc}`.toLowerCase().includes(zhaoKeyword);
}

function zhaoReadCardHtml(zhaoBook) {
  return `
    <article class="zhao_read_card">
      <a href="read.html?kw=${encodeURIComponent(zhaoBook.title)}"><img src="${zhaoBook.cover}" alt="${zhaoEscape(zhaoBook.title)}封面" loading="lazy"></a>
      <h3><a href="read.html?kw=${encodeURIComponent(zhaoBook.title)}">${zhaoEscape(zhaoBook.title)}</a></h3>
      <p class="zhao_read_author">${zhaoEscape(zhaoBook.author)}</p>
      <p class="zhao_read_desc">${zhaoEscape(zhaoBook.desc)}</p>
      <p class="zhao_read_tags">${zhaoBook.tags.join(' ')}</p>
    </article>`;
}

function zhaoReadWideHtml(zhaoBook, zhaoFree) {
  return `
    <article class="zhao_read_wide_card">
      <img src="${zhaoBook.cover}" alt="${zhaoEscape(zhaoBook.title)}封面" loading="lazy">
      <div>
        <h3>${zhaoEscape(zhaoBook.title)}</h3>
        <p class="zhao_read_author">${zhaoEscape(zhaoBook.author)}</p>
        <p class="zhao_read_wide_desc">${zhaoEscape(zhaoBook.desc)}</p>
        <p class="zhao_read_tags">${zhaoBook.tags.join(' ')}${zhaoBook.done ? ' 已完结' : ''}</p>
        ${zhaoFree ? '<button class="zhao_read_free_btn" type="button">限时免费</button>' : '<span class="zhao_read_tip">敬请期待</span>'}
      </div>
    </article>`;
}

function zhaoRenderReadBestsellers() {
  const zhaoKeyword = zhaoReadKeyword();
  let zhaoList;
  if (zhaoReadState.genre === '全部') {
    zhaoList = zhaoReadById(['b1', 'b2', 'b3', 'b4', 'b5']);
  } else {
    zhaoList = ZHAO_READ_BOOKS.filter((zhaoBook) => zhaoBook.genres.includes(zhaoReadState.genre));
  }
  zhaoList = zhaoList.filter(zhaoReadMatches);
  document.getElementById('zhao_read_bestseller_grid').innerHTML = zhaoList.length ? zhaoList.map(zhaoReadCardHtml).join('') : '<div class="zhao_empty">该分类暂无匹配作品</div>';
}

function zhaoRenderReadSection(zhaoId, zhaoIds) {
  const zhaoList = zhaoReadById(zhaoIds).filter(zhaoReadMatches);
  document.getElementById(zhaoId).innerHTML = zhaoList.length ? zhaoList.map(zhaoReadCardHtml).join('') : '<div class="zhao_empty">没有匹配的作品</div>';
}

function zhaoRenderReadEditors() {
  const zhaoList = zhaoReadById(['b6', 'b7', 'b8', 'b9']).filter(zhaoReadMatches);
  document.getElementById('zhao_read_editor_grid').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoBook) => `
      <article class="zhao_read_editor_card">
        <img src="${zhaoBook.cover}" alt="${zhaoEscape(zhaoBook.title)}封面" loading="lazy">
        <div><h3>${zhaoEscape(zhaoBook.title)}</h3><p class="zhao_read_author">${zhaoEscape(zhaoBook.author)}</p><p class="zhao_read_desc">${zhaoEscape(zhaoBook.desc)}</p><p class="zhao_read_tags">${zhaoBook.tags.join(' ')}</p></div>
      </article>`).join('')
    : '<div class="zhao_empty">没有匹配的编辑推荐</div>';
}

function zhaoRenderReadRanks() {
  document.getElementById('zhao_read_rank_grid').innerHTML = ZHAO_READ_RANKS.map((zhaoRank) => {
    const zhaoTop = zhaoRank.list[0];
    const zhaoRest = zhaoRank.list.slice(1);
    return `
      <section class="zhao_read_rank_card">
        <h3>${zhaoRank.title}</h3>
        <p class="zhao_read_rank_note">${zhaoRank.note}</p>
        <div class="zhao_read_rank_top"><div><b>1</b><a href="read.html?kw=${encodeURIComponent(zhaoTop[0])}">${zhaoEscape(zhaoTop[0])}</a><span>${zhaoTop[1]}</span></div>${zhaoRank.topCover ? `<img src="${zhaoRank.topCover}" alt="${zhaoEscape(zhaoTop[0])}封面" loading="lazy">` : ''}</div>
        <ol start="2">${zhaoRest.map((zhaoItem, zhaoIndex) => `<li><b>${zhaoIndex + 2}</b><a href="read.html?kw=${encodeURIComponent(zhaoItem[0])}">${zhaoEscape(zhaoItem[0])}</a><span>${zhaoItem[1]}</span></li>`).join('')}</ol>
        <a class="zhao_read_detail" href="read.html?kw=${encodeURIComponent(zhaoTop[0])}">查看详情</a>
      </section>`;
  }).join('');
}

function zhaoRenderReadWide(zhaoGridId, zhaoIds, zhaoFree) {
  const zhaoList = zhaoReadById(zhaoIds).filter(zhaoReadMatches);
  document.getElementById(zhaoGridId).innerHTML = zhaoList.length ? zhaoList.map((zhaoBook) => zhaoReadWideHtml(zhaoBook, zhaoFree)).join('') : '<div class="zhao_empty">没有匹配的作品</div>';
}

function zhaoRenderReadRecent() {
  const zhaoKeyword = zhaoReadKeyword();
  const zhaoList = ZHAO_READ_RECENT.filter((zhaoItem) => !zhaoKeyword || zhaoItem[0].toLowerCase().includes(zhaoKeyword));
  document.getElementById('zhao_read_recent_grid').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoItem) => `<a class="zhao_read_recent_item" href="read.html?kw=${encodeURIComponent(zhaoItem[0])}"><b>${zhaoEscape(zhaoItem[0])}</b><time>${zhaoItem[1]} · ${zhaoEscape(zhaoItem[2])}</time></a>`).join('')
    : '<div class="zhao_empty">没有匹配的更新</div>';
}

function zhaoRenderReadGuess() {
  const zhaoIds = ['b26', 'b27', 'b28', 'b29', 'b30'];
  const zhaoPool = zhaoReadById(zhaoIds);
  const zhaoList = Array.from({ length: 5 }, (zhaoUnused, zhaoIndex) => zhaoPool[(zhaoIndex + zhaoReadState.guessOffset) % zhaoPool.length]).filter(zhaoReadMatches);
  document.getElementById('zhao_read_guess_grid').innerHTML = zhaoList.length ? zhaoList.map(zhaoReadCardHtml).join('') : '<div class="zhao_empty">没有匹配的推荐</div>';
}

function zhaoRenderReadAll() {
  zhaoRenderReadBestsellers();
  zhaoRenderReadEditors();
  zhaoRenderReadSection('zhao_read_member_grid', ['b10', 'b11', 'b12', 'b13', 'b14']);
  zhaoRenderReadSection('zhao_read_sign_grid', ['b16', 'b17', 'b18', 'b19', 'b20']);
  zhaoRenderReadSection('zhao_read_mystery_grid', ['b21', 'b22', 'b23', 'b24', 'b25']);
  zhaoRenderReadRanks();
  zhaoRenderReadWide('zhao_read_free_grid', ['b31', 'b32', 'b33'], true);
  zhaoRenderReadWide('zhao_read_tomorrow_grid', ['b34', 'b35', 'b36'], false);
  zhaoRenderReadRecent();
  zhaoRenderReadGuess();
}

document.addEventListener('DOMContentLoaded', () => {
  if (ZHAO_PAGE !== 'read') {
    return;
  }
  zhaoRenderReadAll();

  document.getElementById('zhao_read_genre_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-read-genre]');
    if (!zhaoButton) {
      return;
    }
    zhaoReadState.genre = zhaoButton.dataset.readGenre;
    document.querySelectorAll('[data-read-genre]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderReadBestsellers();
  });

  document.getElementById('zhao_read_cat').addEventListener('click', () => {
    const zhaoPanel = document.getElementById('zhao_read_cat_panel');
    zhaoPanel.hidden = !zhaoPanel.hidden;
    document.getElementById('zhao_read_search_form').hidden = true;
  });

  document.getElementById('zhao_read_search_toggle').addEventListener('click', () => {
    const zhaoForm = document.getElementById('zhao_read_search_form');
    zhaoForm.hidden = !zhaoForm.hidden;
    document.getElementById('zhao_read_cat_panel').hidden = true;
    if (!zhaoForm.hidden) {
      zhaoForm.elements.kw.focus();
    }
  });

  document.getElementById('zhao_read_search_form').addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    const zhaoKeyword = zhaoEvent.currentTarget.elements.kw.value.trim();
    if (zhaoKeyword) {
      window.location.href = `read.html?kw=${encodeURIComponent(zhaoKeyword)}#zhao_read_bestseller`;
    }
  });

  document.getElementById('zhao_read_app').addEventListener('click', () => zhaoToast('豆瓣阅读 App 下载为课程演示'));

  document.getElementById('zhao_read_refresh').addEventListener('click', () => {
    zhaoReadState.guessOffset = (zhaoReadState.guessOffset + 1) % 5;
    zhaoRenderReadGuess();
  });

  document.querySelectorAll('.zhao_read_free_btn').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => zhaoToast('限时免费阅读为课程演示')));

  document.querySelectorAll('[data-read-banner]').forEach((zhaoButton) => zhaoButton.addEventListener('click', () => {
    zhaoReadState.banner = Number(zhaoButton.dataset.readBanner);
    document.querySelectorAll('[data-read-banner]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    document.getElementById('zhao_read_hero').classList.toggle('is_secondary', zhaoReadState.banner === 1);
  }));
});
