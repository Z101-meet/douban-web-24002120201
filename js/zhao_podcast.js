/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_podcast.js
 * 创建时间：2026-12-18  最后修改：2026-12-20
 * 大模型：Kimi-K3.1-Pro
 * 说明：播客频道的本地演示数据、榜单切换、分类筛选、搜索与播放状态交互
 */

const zhaoPodcastState = { rank: 'potential', category: '商业科技' };

const ZHAO_PODCAST_RECOMMENDS = [
  { show: '电影不无聊', title: 'Vol.589《复仇者联盟 5》：算盘敲碎情怀！', duration: '1小时2分', cover: 'images/podcast/rec-pc-01.jpg', color: '#505050' },
  { show: '现在进行时', title: '共创｜从 Brand、City、Design 角度透视东亚', duration: '1小时21分', cover: 'images/podcast/rec-pc-02.jpg', color: '#70002f' },
  { show: '另辟西径', title: 'VOL75 谈谈学生思维：为什么毕业多年，我…', duration: '48分钟', cover: 'images/podcast/rec-pc-03.jpg', color: '#217357' },
  { show: '壮游者｜人文旅行声音游记', title: '去撒野｜走着走着就到了 - 关于我在尼泊尔…', duration: '1小时11分', cover: 'images/podcast/rec-pc-04.jpg', color: '#700008' },
  { show: '耳报EART', title: '港风传奇：选美、金曲、40年影坛争霸…', duration: '1小时56分', cover: 'images/podcast/rec-pc-05.jpg', color: '#714246' },
  { show: 'Prada品牌播客', title: '【传奇】巫鸿对话彭薇、宋冬｜建筑、时…', duration: '43分钟', cover: 'images/podcast/rec-pc-06.jpg', color: '#737373' },
  { show: '文化测候所', title: '环游｜纽约大都会博物馆的诞生：镀金时代…', duration: '1小时12分', cover: 'images/podcast/rec-pc-07.jpg', color: '#1e2872' },
  { show: '人在井底', title: 'Ep.63 2026裁员桌：员工的缅北和霸总的渡劫', duration: '1小时38分', cover: 'images/podcast/rec-pc-08.jpg', color: '#707173' }
];

const ZHAO_PODCAST_RANKS = [
  { show: '明日之路', title: '食事求是08｜地球要被人类吃光了吗？新书分享 #Vol.108', duration: '53分钟', cover: 'images/podcast/podcast-rank-pc-05.jpg' },
  { show: '西娅快跑', title: '91 如何游戏化你的运动体验？', duration: '50分钟', cover: 'images/podcast/podcast-rank-pc-06.jpg' },
  { show: '火象三傻妙妙屋', title: '135.做梦！人类大脑下班后的即兴创作', duration: '1小时23分', cover: 'images/podcast/podcast-rank-pc-07.jpg' },
  { show: '咖啤OK', title: 'EPS 057｜啤酒地图新疆站：从雪山风物到千亩酒花田', duration: '59分钟', cover: 'images/podcast/podcast-rank-pc-01.jpg' },
  { show: '回声场Echora', title: '14th Echo｜对话姜小黑：他不讲笑话时在读什么', duration: '1小时52分', cover: 'images/podcast/podcast-rank-pc-02.jpg' },
  { show: '求异存同', title: 'EP53. 精神在流血，却未必能被看见：聊聊抑郁症', duration: '52分钟', cover: 'images/podcast/podcast-rank-pc-08.jpg' },
  { show: '越烤越糊 Overcooked', title: '第三十二道：我在冰岛做翻译', duration: '1小时33分', cover: 'images/podcast/podcast-rank-pc-09.jpg' },
  { show: '旺角淘词城', title: 'vol.223 林家谦《冬季限定》，限定的旅程', duration: '51分钟', cover: 'images/podcast/podcast-rank-pc-10.jpg' },
  { show: '手动存档', title: '漫谈塞尔达传说｜童年的终结·一曲悠扬时之笛', duration: '1小时40分', cover: 'images/podcast/podcast-rank-pc-03.jpg' },
  { show: '镜面反射', title: 'Vol.38 陆源×刘绍禹：AI来了，文学怎么办？', duration: '2小时33分', cover: 'images/podcast/podcast-rank-pc-04.jpg' }
];

const ZHAO_PODCAST_SHOWS = [
  { title: '半拿铁｜商业沉浮录', rating: '8.1', cover: 'images/podcast/podcast-category-pc-01.jpg', categories: ['商业科技', '社会与人文', '自我成长', '阅读', '闲趣找乐', '体育运动'] },
  { title: '声动早咖啡', rating: '8.4', cover: 'images/podcast/podcast-category-pc-02.jpg', categories: ['商业科技', '健康与生活', '自我成长', '科学与自然', '闲趣找乐'] },
  { title: '商业就是这样', rating: '8.7', cover: 'images/podcast/podcast-category-pc-03.jpg', categories: ['商业科技', '自我成长', '社会与人文', '阅读', '影视娱乐', '科学与自然', '悬疑故事', '体育运动'] },
  { title: '无人知晓', rating: '8.6', cover: 'images/podcast/podcast-category-pc-04.jpg', categories: ['商业科技', '自我成长', '阅读', '社会与人文', '健康与生活'] },
  { title: '钱粮胡同FM', rating: '8.3', cover: 'images/podcast/podcast-category-pc-05.jpg', categories: ['健康与生活', '闲趣找乐', '社会与人文', '音乐', '自我成长', '体育运动'] },
  { title: '高能量', rating: '8.5', cover: 'images/podcast/podcast-category-pc-06.jpg', categories: ['自我成长', '体育运动', '健康与生活', '商业科技', '艺术与时尚', '科学与自然'] },
  { title: "What's Next｜科技早知道", rating: '8.8', cover: 'images/podcast/podcast-category-pc-07.jpg', categories: ['商业科技', '科学与自然', '自我成长', '社会与人文', '影视娱乐', '体育运动'] },
  { title: '文化测候所', rating: '8.9', cover: 'images/podcast/podcast-pc-01.jpg', categories: ['阅读', '社会与人文', '艺术与时尚', '音乐', '影视娱乐', '闲趣找乐', '科学与自然', '悬疑故事'] },
  { title: '人在井底', rating: '8.2', cover: 'images/podcast/podcast-pc-02.jpg', categories: ['悬疑故事', '影视娱乐', '社会与人文', '阅读', '艺术与时尚', '商业科技', '科学与自然'] },
  { title: 'EZ Fashion', rating: '8.0', cover: 'images/podcast/podcast-pc-03.jpg', categories: ['艺术与时尚', '闲趣找乐', '影视娱乐', '音乐', '社会与人文'] },
  { title: '旺角淘词城', rating: '8.6', cover: 'images/podcast/podcast-rank-pc-10.jpg', categories: ['音乐', '社会与人文', '影视娱乐', '艺术与时尚', '阅读'] },
  { title: '西娅快跑', rating: '8.4', cover: 'images/podcast/podcast-category-pc-06.jpg', categories: ['体育运动', '健康与生活', '自我成长', '闲趣找乐', '社会与人文', '音乐'] },
  { title: '知行小酒馆', rating: '8.2', cover: 'images/podcast/podcast-shows-pc-01.jpg', categories: ['商业科技', '自我成长', '闲趣找乐', '社会与人文', '阅读', '健康与生活', '体育运动'] },
  { title: '乱翻书', rating: '8.5', cover: 'images/podcast/podcast-shows-pc-02.jpg', categories: ['阅读', '社会与人文', '艺术与时尚', '闲趣找乐', '影视娱乐', '悬疑故事', '音乐'] },
  { title: '起朱楼宴宾客', rating: '8.1', cover: 'images/podcast/podcast-shows-pc-03.jpg', categories: ['音乐', '艺术与时尚', '影视娱乐', '阅读', '闲趣找乐'] },
  { title: '明日之路', rating: '8.5', cover: 'images/podcast/podcast-rank-pc-05.jpg', categories: ['阅读', '社会与人文', '自我成长', '悬疑故事', '健康与生活'] },
  { title: '求异存同', rating: '8.3', cover: 'images/podcast/podcast-rank-pc-08.jpg', categories: ['社会与人文', '健康与生活', '自我成长', '阅读', '悬疑故事', '体育运动'] },
  { title: '越烤越糊 Overcooked', rating: '8.0', cover: 'images/podcast/podcast-rank-pc-09.jpg', categories: ['闲趣找乐', '影视娱乐', '艺术与时尚', '音乐', '健康与生活', '悬疑故事', '科学与自然'] },
  { title: '手动存档', rating: '8.2', cover: 'images/podcast/podcast-rank-pc-03.jpg', categories: ['影视娱乐', '闲趣找乐', '艺术与时尚', '科学与自然', '音乐', '悬疑故事', '商业科技'] },
  { title: '镜面反射', rating: '8.4', cover: 'images/podcast/podcast-rank-pc-04.jpg', categories: ['阅读', '艺术与时尚', '社会与人文', '影视娱乐', '悬疑故事'] },
  { title: '咖啤OK', rating: '8.1', cover: 'images/podcast/podcast-rank-pc-01.jpg', categories: ['闲趣找乐', '健康与生活', '社会与人文', '商业科技', '体育运动', '科学与自然'] },
  { title: '回声场Echora', rating: '8.3', cover: 'images/podcast/podcast-rank-pc-02.jpg', categories: ['音乐', '艺术与时尚', '影视娱乐', '社会与人文', '阅读', '科学与自然', '悬疑故事'] },
  { title: '火象三傻妙妙屋', rating: '8.0', cover: 'images/podcast/podcast-rank-pc-07.jpg', categories: ['闲趣找乐', '影视娱乐', '悬疑故事', '自我成长', '体育运动'] }
];

const ZHAO_PODCAST_PLAYLISTS = [
  { title: '真人秀正在成为当下最重要的社会文本吗?', count: 11, cover: 'images/podcast/playlist-pc-01.jpg', color: '#6f5c48' },
  { title: '亚裔何以团结？种族与性别孰重？', count: 15, cover: 'images/podcast/playlist-pc-02.jpg', color: '#537198' },
  { title: '博物馆云逛指南｜国际博物馆日特别推荐', count: 16, cover: 'images/podcast/playlist-pc-03.jpg', color: '#580003' },
  { title: '欧洲热浪与制冷贫困，谁在真正承受高温？', count: 18, cover: 'images/podcast/playlist-pc-04.jpg', color: '#154775' },
  { title: 'DeepSeek一周年与AI的年度狂飙', count: 14, cover: 'images/podcast/playlist-pc-05.jpg', color: '#191071' },
  { title: '「教授太太」与西南联大史的另一面', count: 20, cover: 'images/podcast/playlist-pc-06.jpg', color: '#b47641' },
  { title: '读诺奖得主安妮·卡森：爱欲为何苦甜并存？', count: 15, cover: 'images/podcast/playlist-pc-07.jpg', color: '#29211c' },
  { title: '世界读书日｜为何说莎士比亚创造了现代人？', count: 23, cover: 'images/podcast/playlist-pc-08.jpg', color: '#46a3c8' }
];

function zhaoPodcastKeyword() {
  return (new URLSearchParams(window.location.search).get('kw') || '').trim().toLowerCase();
}

function zhaoPodcastMatches(zhaoItem) {
  const zhaoKeyword = zhaoPodcastKeyword();
  return !zhaoKeyword || `${zhaoItem.show || ''}${zhaoItem.title}`.toLowerCase().includes(zhaoKeyword);
}

function zhaoPodcastPlayHtml(zhaoTitle) {
  return `<button class="zhao_podcast_play" type="button" data-podcast-play="${zhaoEscape(zhaoTitle)}" aria-label="播放${zhaoEscape(zhaoTitle)}">▶</button>`;
}

function zhaoPodcastRecommendHtml(zhaoItem) {
  return `
    <article class="zhao_podcast_recommend_card" style="--zhao-podcast-color:${zhaoItem.color}">
      <img class="zhao_podcast_recommend_cover" src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.show)}封面">
      <div class="zhao_podcast_recommend_body">
        <h3>${zhaoEscape(zhaoItem.show)}</h3>
        <p>${zhaoEscape(zhaoItem.title)}</p>
        <div class="zhao_podcast_card_bottom"><span>${zhaoItem.duration}</span>${zhaoPodcastPlayHtml(zhaoItem.title)}</div>
      </div>
    </article>`;
}

function zhaoPodcastRankHtml(zhaoItem, zhaoIndex) {
  const zhaoCover = zhaoItem.cover
    ? `<img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.show)}封面">`
    : `<span class="zhao_podcast_text_cover">${zhaoEscape(zhaoItem.show)}</span>`;
  return `
    <li class="zhao_podcast_rank_item">
      <span class="zhao_podcast_rank_number">${zhaoIndex + 1}</span>
      <div class="zhao_podcast_rank_cover">${zhaoCover}</div>
      <div class="zhao_podcast_rank_body">
        <h3>${zhaoEscape(zhaoItem.show)}</h3>
        <p>${zhaoEscape(zhaoItem.title)}</p>
        <span>${zhaoItem.duration}</span>
      </div>
      ${zhaoPodcastPlayHtml(zhaoItem.title)}
    </li>`;
}

function zhaoPodcastShowHtml(zhaoItem) {
  return `
    <article class="zhao_podcast_show_card">
      <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      <h3>${zhaoEscape(zhaoItem.title)} <span>${zhaoItem.rating}</span></h3>
    </article>`;
}

function zhaoPodcastPlaylistHtml(zhaoItem) {
  return `
    <article class="zhao_podcast_playlist_card" style="--zhao-podcast-color:${zhaoItem.color}">
      <div class="zhao_podcast_playlist_cover">
        <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy">
        <span>热点播客<b>本周</b></span>
      </div>
      <h3>${zhaoEscape(zhaoItem.title)}</h3>
      <div class="zhao_podcast_card_bottom"><span>${zhaoItem.count}期内容</span>${zhaoPodcastPlayHtml(zhaoItem.title)}</div>
    </article>`;
}

function zhaoRenderPodcastRecommendations() {
  const zhaoList = ZHAO_PODCAST_RECOMMENDS.filter(zhaoPodcastMatches);
  document.getElementById('zhao_podcast_recommend_grid').innerHTML = zhaoList.length
    ? zhaoList.map(zhaoPodcastRecommendHtml).join('')
    : '<div class="zhao_empty">没有匹配的推荐节目</div>';
}

function zhaoRenderPodcastRanks() {
  let zhaoList = ZHAO_PODCAST_RANKS.filter(zhaoPodcastMatches);
  if (zhaoPodcastState.rank === 'hot') {
    zhaoList = [...zhaoList].reverse();
  } else if (zhaoPodcastState.rank === 'followed') {
    zhaoList = [...zhaoList].sort((a, b) => a.show.localeCompare(b.show, 'zh-CN'));
  }
  document.getElementById('zhao_podcast_rank_list').innerHTML = zhaoList.length
    ? zhaoList.map(zhaoPodcastRankHtml).join('')
    : '<div class="zhao_empty">没有匹配的榜单节目</div>';
}

function zhaoRenderPodcastShows() {
  const zhaoList = ZHAO_PODCAST_SHOWS.filter((zhaoItem) => (zhaoPodcastKeyword() || zhaoItem.categories.includes(zhaoPodcastState.category)) && zhaoPodcastMatches(zhaoItem));
  const zhaoPageList = zhaoList.slice(0, 10);
  document.getElementById('zhao_podcast_show_grid').innerHTML = zhaoPageList.length
    ? zhaoPageList.map(zhaoPodcastShowHtml).join('')
    : '<div class="zhao_empty">该分类暂无匹配播客</div>';
}

function zhaoRenderPodcastPlaylists() {
  const zhaoList = ZHAO_PODCAST_PLAYLISTS.filter(zhaoPodcastMatches);
  document.getElementById('zhao_podcast_playlist_grid').innerHTML = zhaoList.length
    ? zhaoList.map(zhaoPodcastPlaylistHtml).join('')
    : '<div class="zhao_empty">没有匹配的播单</div>';
}

function zhaoRenderPodcastAll() {
  zhaoRenderPodcastRecommendations();
  zhaoRenderPodcastRanks();
  zhaoRenderPodcastShows();
  zhaoRenderPodcastPlaylists();
}

function zhaoBindPodcastEvents() {
  document.getElementById('zhao_podcast_rank_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-rank]');
    if (!zhaoButton) {
      return;
    }
    zhaoPodcastState.rank = zhaoButton.dataset.rank;
    document.querySelectorAll('[data-rank]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderPodcastRanks();
  });
  document.getElementById('zhao_podcast_category_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-category]');
    if (!zhaoButton) {
      return;
    }
    zhaoPodcastState.category = zhaoButton.dataset.category;
    document.querySelectorAll('[data-category]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderPodcastShows();
  });
  document.body.addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-podcast-play]');
    if (!zhaoButton) {
      return;
    }
    const zhaoPlaying = zhaoButton.classList.toggle('is_playing');
    zhaoButton.textContent = zhaoPlaying ? '■' : '▶';
    zhaoButton.setAttribute('aria-label', `${zhaoPlaying ? '暂停' : '播放'}${zhaoButton.dataset.podcastPlay}`);
    zhaoToast(zhaoPlaying ? '播放状态演示已开启' : '播放状态演示已暂停');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (ZHAO_PAGE !== 'podcast') {
    return;
  }
  zhaoRenderPodcastAll();
  zhaoBindPodcastEvents();
});
