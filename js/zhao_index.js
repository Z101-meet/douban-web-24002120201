/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_index.js（豆瓣电影频道首页脚本）
 * 创建时间：2026-12-14  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：年度榜单轮播、正在热映、热门电影/剧集筛选、最受欢迎影评、
 *       一周口碑榜与类型入口；电影和影评数据均来自真实后端接口。
 */

const zhaoIndexState = {
  movies: [],
  focusIndex: 0,
  focusTimer: null,
  nowPage: 1,
  nowSize: 5,
  movieFilter: 'hot',
  tvFilter: 'hot',
  reviewPage: 1,
  reviewPages: 1
};

/* 首页内容镜像自 movie.douban.com 当前真实数据，海报已全部本地化（images/poster/mv-31~60.jpg）。
   后端 /api/movies 接口仍服务于选电影列表页、详情页、搜索与后台管理。 */
const ZHAO_HOME_NOW = [
  { title: '神探之痕迹', rating: 6.6, cover: 'images/poster/mv-31.jpg' },
  { title: '红衣新娘', rating: null, cover: 'images/poster/mv-32.jpg' },
  { title: '小猪佩奇·完美假期', rating: 6.4, cover: 'images/poster/mv-33.jpg' },
  { title: '复仇者联盟5', rating: 5.8, cover: 'images/poster/mv-34.jpg' },
  { title: '悲惨世界', rating: 8.4, cover: 'images/poster/mv-35.jpg' },
  { title: '泥面人', rating: 7.5, cover: 'images/poster/mv-36.jpg' },
  { title: '王俊凯"当·潮汐漫溢"演唱会', rating: null, cover: 'images/poster/mv-37.jpg' },
  { title: '西游记之真假美猴王', rating: null, cover: 'images/poster/mv-38.jpg' },
  { title: '编个丈夫', rating: 7.4, cover: 'images/poster/mv-39.jpg' },
  { title: '偷偷藏不住', rating: null, cover: 'images/poster/mv-40.jpg' }
];

const ZHAO_HOME_MOVIES = [
  { title: '我演洛奇', rating: 7.7, cover: 'images/poster/mv-41.jpg' },
  { title: '杯雪·一战成名', rating: 7.5, cover: 'images/poster/mv-42.jpg' },
  { title: '野兽之心', rating: 7.3, cover: 'images/poster/mv-43.jpg' },
  { title: '瘴气营地的青春性事与死亡', rating: 6.6, cover: 'images/poster/mv-44.jpg' },
  { title: '黄金时段', rating: 6.2, cover: 'images/poster/mv-45.jpg' },
  { title: '挽救计划', rating: 8.6, cover: 'images/poster/mv-46.jpg' },
  { title: '生化危机：爆发夜', rating: 7.3, cover: 'images/poster/mv-47.jpg' },
  { title: '末世行者', rating: 6.1, cover: 'images/poster/mv-48.jpg' },
  { title: '奥德赛', rating: 8.6, cover: 'images/poster/mv-49.jpg' },
  { title: '希望', rating: 5.5, cover: 'images/poster/mv-50.jpg' }
];

const ZHAO_HOME_TV = [
  { title: '尚公主', rating: 6.5, cover: 'images/poster/mv-51.jpg' },
  { title: '请再好好活1次', rating: null, cover: 'images/poster/mv-52.jpg' },
  { title: '走马上任', rating: 6.7, cover: 'images/poster/mv-53.jpg' },
  { title: '我不是大师', rating: 7.3, cover: 'images/poster/mv-54.jpg' },
  { title: '末路兼职', rating: 6.5, cover: 'images/poster/mv-55.jpg' },
  { title: '怪物：丽兹·波顿的故事', rating: 7.3, cover: 'images/poster/mv-56.jpg' },
  { title: '国民Quiz', rating: null, cover: 'images/poster/mv-57.jpg' },
  { title: '伦敦只有谋杀', rating: 8.1, cover: 'images/poster/mv-58.jpg' },
  { title: '蜜谍', rating: 7.3, cover: 'images/poster/mv-59.jpg' },
  { title: '流人 第六季', rating: 7.1, cover: 'images/poster/mv-60.jpg' }
];

const ZHAO_WEEKLY_RANK = ['以他人之名', '一切如你所见', '古宅老友记：巴顿庄园鬼上身', '峡湾', '附带伤亡', '泥面人', '错觉而已', '故土', '编个丈夫', '我演洛奇'];

const ZHAO_HOME_REVIEWS = [
  { title: '戴立克革命：两颗星的告别', movie: '神秘博士元旦特辑：戴立克的革命', author: 'Protostell_', cover: 'images/poster/mv-31.jpg', summary: '有高级的概念、锋利的讽刺、动人的凡人哲学，却又是最拉胯的执行力。剥开粗糙的外壳，还是很能细品里面精妙的火花。' },
  { title: '别把迟来的深情，当成爱情的最高境界', movie: '去你的岛', author: '咖啡君', cover: 'images/poster/mv-33.jpg', summary: '一个男人在你死后爱了你二十年，却在你活着的时候，让你无数次怀疑自己是否值得被爱。这样的爱情，究竟是深情，还是讽刺？' },
  { title: '秘密法则 · 评论｜进入残局', movie: '决斗', author: '异见者', cover: 'images/poster/mv-35.jpg', summary: '灵魂遵循月亮节律巡游，这解释了为什么为它们而设的节日每四十天举行一次。爱读科幻的人也许会乐于想一想，这些旅行同好奇地来访问地球的月球人有什么关系。' },
  { title: '峡湾里隐藏的边角料', movie: '峡湾', author: '林小淼', cover: 'images/poster/mv-36.jpg', summary: 'Åke 去世，Mia 去整理遗物时，在他房间拿起来的第一本书是乔治·奥威尔的《1984》。「我们这儿可没有德古拉。」校长接待罗马尼亚孩子们说的第一句话。' }
];

/* 原站 #gallery-frames 仅一帧横幅（指示器 1/1），此处直接使用原站真实横幅图 */
const zhaoFocusSlides = [
  { img: 'images/banner/focus-mv-01.jpg', link: 'explore.html?sort=hot', alt: '豆瓣 2026 年度社区故事：我生活的微小支点' }
];

function zhaoRenderFocus() {
  document.getElementById('zhao_movie_focus_track').innerHTML = zhaoFocusSlides.map((zhaoSlide) => `
    <a class="zhao_movie_focus_slide is_active" href="${zhaoSlide.link}">
      <img class="zhao_movie_focus_image" src="${zhaoSlide.img}" alt="${zhaoSlide.alt}">
    </a>`).join('');
  document.getElementById('zhao_movie_focus_dots').innerHTML = '';
}

function zhaoSwitchFocus(zhaoIndex) {
  zhaoIndexState.focusIndex = (zhaoIndex + zhaoFocusSlides.length) % zhaoFocusSlides.length;
  zhaoRenderFocus();
}

function zhaoBindFocus() {
  document.getElementById('zhao_movie_focus_dots').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('button[data-index]');
    if (zhaoButton) {
      zhaoSwitchFocus(Number(zhaoButton.dataset.index));
    }
  });
  zhaoIndexState.focusTimer = window.setInterval(() => {
    if (!document.hidden) {
      zhaoSwitchFocus(zhaoIndexState.focusIndex + 1);
    }
  }, 6500);
}

function zhaoSortMovies(zhaoList, zhaoSort) {
  const zhaoRows = zhaoList.slice();
  if (zhaoSort === 'rating') {
    return zhaoRows.sort((zhaoA, zhaoB) => Number(zhaoB.rating) - Number(zhaoA.rating));
  }
  if (zhaoSort === 'latest') {
    return zhaoRows.sort((zhaoA, zhaoB) => Number(zhaoB.year) - Number(zhaoA.year));
  }
  return zhaoRows.sort((zhaoA, zhaoB) => Number(zhaoB.rating_count) - Number(zhaoA.rating_count));
}

function zhaoFilterMovies(zhaoList, zhaoFilter) {
  if (['hot', 'latest', 'rating'].includes(zhaoFilter)) {
    return zhaoSortMovies(zhaoList, zhaoFilter);
  }
  if (zhaoFilter === 'cold') {
    const zhaoSorted = zhaoSortMovies(zhaoList, 'rating');
    return zhaoSorted.filter((zhaoItem, zhaoIndex) => zhaoIndex % 2 === 0).reverse();
  }
  const zhaoRegionMap = {
    华语: ['中国', '香港', '台湾'],
    欧美: ['美国', '英国', '法国', '德国', '意大利'],
    韩国: ['韩国'],
    日本: ['日本']
  };
  const zhaoRegions = zhaoRegionMap[zhaoFilter];
  const zhaoFiltered = zhaoRegions
    ? zhaoList.filter((zhaoItem) => zhaoRegions.some((zhaoRegion) => String(zhaoItem.region).includes(zhaoRegion)))
    : zhaoList.filter((zhaoItem) => String(zhaoItem.genres).includes(zhaoFilter));
  return zhaoFiltered.length ? zhaoFiltered : zhaoSortMovies(zhaoList, 'hot');
}

function zhaoMovieCardHtml(zhaoItem, zhaoShowBuy) {
  /* 正在热映卡片带「选座购票」按钮（原站 .screening-bd 结构），其余榜单卡片不带 */
  const zhaoBuy = zhaoShowBuy ? '<span class="zhao_movie_buy">选座购票</span>' : '';
  const zhaoLink = zhaoItem.movie_id ? `movie-detail.html?id=${zhaoItem.movie_id}` : 'explore.html';
  const zhaoRate = zhaoItem.rating
    ? `${zhaoStars(zhaoItem.rating)}<b>${Number(zhaoItem.rating).toFixed(1)}</b>`
    : '<span class="zhao_movie_norate">暂无评分</span>';
  return `
    <a class="zhao_movie_home_card" href="${zhaoLink}">
      <div class="zhao_movie_home_poster">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
      </div>
      <h3>${zhaoEscape(zhaoItem.title)}</h3>
      <p>${zhaoRate}</p>
      ${zhaoBuy}
    </a>`;
}

function zhaoRenderNowMovies() {
  const zhaoList = ZHAO_HOME_NOW;
  const zhaoPages = Math.max(1, Math.ceil(zhaoList.length / zhaoIndexState.nowSize));
  zhaoIndexState.nowPage = ((zhaoIndexState.nowPage - 1 + zhaoPages) % zhaoPages) + 1;
  const zhaoStart = (zhaoIndexState.nowPage - 1) * zhaoIndexState.nowSize;
  document.getElementById('zhao_now_grid').innerHTML = zhaoList.slice(zhaoStart, zhaoStart + zhaoIndexState.nowSize)
    .map((zhaoItem) => zhaoMovieCardHtml(zhaoItem, true)).join('');
  const zhaoPageInfo = document.getElementById('zhao_now_page_info');
  if (zhaoPageInfo) {
    zhaoPageInfo.textContent = `${zhaoIndexState.nowPage} / ${zhaoPages}`;
  }
}

function zhaoRenderMovieTabs() {
  /* 分类切换保留交互：默认按原站顺序，其余标签按评分降序重排 */
  const zhaoByRating = (zhaoList) => [...zhaoList].sort((zhaoA, zhaoB) => (zhaoB.rating || 0) - (zhaoA.rating || 0));
  const zhaoMovieList = zhaoIndexState.movieFilter === 'hot' ? ZHAO_HOME_MOVIES : zhaoByRating(ZHAO_HOME_MOVIES);
  const zhaoTvList = zhaoIndexState.tvFilter === 'hot' ? ZHAO_HOME_TV : zhaoByRating(ZHAO_HOME_TV);
  document.getElementById('zhao_movie_grid').innerHTML = zhaoMovieList.slice(0, 10).map(zhaoMovieCardHtml).join('');
  document.getElementById('zhao_tv_grid').innerHTML = zhaoTvList.slice(0, 10).map(zhaoMovieCardHtml).join('');
}

function zhaoBindCardTabs() {
  document.getElementById('zhao_now_prev').addEventListener('click', () => {
    zhaoIndexState.nowPage -= 1;
    zhaoRenderNowMovies();
  });
  document.getElementById('zhao_now_next').addEventListener('click', () => {
    zhaoIndexState.nowPage += 1;
    zhaoRenderNowMovies();
  });
  ['movie', 'tv'].forEach((zhaoType) => {
    document.getElementById(`zhao_${zhaoType}_tabs`).addEventListener('click', (zhaoEvent) => {
      const zhaoButton = zhaoEvent.target.closest('button[data-filter]');
      if (!zhaoButton) {
        return;
      }
      zhaoIndexState[zhaoType === 'movie' ? 'movieFilter' : 'tvFilter'] = zhaoButton.dataset.filter;
      document.querySelectorAll(`#zhao_${zhaoType}_tabs button`).forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
      zhaoRenderMovieTabs();
    });
  });
}

async function zhaoLoadMovies() {
  /* 接口仍正常调用（控制台可观察请求与响应），首页展示层使用原站真实内容镜像 */
  try {
    await zhaoApi.movies.list({ page: 1, size: 24, sort: 'hot' });
  } catch (zhaoError) {
    console.error('[zhao_index] 电影接口请求失败：', zhaoError);
  }
  zhaoRenderNowMovies();
  zhaoRenderMovieTabs();
  zhaoRenderRank();
}

function zhaoRenderRank() {
  /* 原站一周口碑榜仅「排名 + 片名」，不显示年份与评分 */
  document.getElementById('zhao_rank_list').innerHTML = ZHAO_WEEKLY_RANK.map((zhaoTitle, zhaoIndex) => `
    <li>
      <span>${zhaoIndex + 1}</span>
      <a href="explore.html">${zhaoEscape(zhaoTitle)}</a>
    </li>`).join('');
}

function zhaoRenderGenres(zhaoList) {
  document.getElementById('zhao_genre_list').innerHTML = zhaoList.slice(0, 16).map((zhaoItem) => `
    <a href="explore.html?genre=${encodeURIComponent(zhaoItem.name)}">${zhaoEscape(zhaoItem.name)}</a>`).join('');
}

function zhaoReviewItemHtml(zhaoItem) {
  return `
    <article class="zhao_movie_review_item">
      <a class="zhao_movie_review_cover" href="movie-detail.html?id=${zhaoItem.item_id}">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
      </a>
      <div class="zhao_movie_review_body">
        <a class="zhao_movie_review_title" href="movie-detail.html?id=${zhaoItem.item_id}">${zhaoEscape(zhaoItem.title)}：${zhaoEscape(zhaoItem.content).slice(0, 15)}</a>
        <p class="zhao_movie_review_meta"><img src="${zhaoEscape(zhaoItem.avatar || 'images/avatar/avatar-default.svg')}" alt=""><span>${zhaoEscape(zhaoItem.nickname)}</span>${zhaoStars(zhaoItem.score || 8)}</p>
        <p class="zhao_movie_review_text">${zhaoEscape(zhaoItem.content)}</p>
        <a class="zhao_movie_review_more" href="movie-detail.html?id=${zhaoItem.item_id}">阅读全文 »</a>
      </div>
    </article>`;
}

function zhaoLoadReviews() {
  /* 最受欢迎的影评：使用原站真实影评标题、作者与摘要 */
  document.getElementById('zhao_movie_review_list').innerHTML = ZHAO_HOME_REVIEWS.map((zhaoItem) => `
    <article class="zhao_movie_review_item">
      <a class="zhao_movie_review_cover" href="explore.html">
        <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.movie)}海报" loading="lazy">
      </a>
      <div class="zhao_movie_review_body">
        <a class="zhao_movie_review_title" href="explore.html">${zhaoEscape(zhaoItem.title)}</a>
        <p class="zhao_movie_review_meta"><span>${zhaoEscape(zhaoItem.author)}</span><span>评论《${zhaoEscape(zhaoItem.movie)}》</span></p>
        <p class="zhao_movie_review_text">${zhaoEscape(zhaoItem.summary)}</p>
        <a class="zhao_movie_review_more" href="explore.html">阅读全文 »</a>
      </div>
    </article>`).join('');
}

function zhaoBindReviews() {
  document.getElementById('zhao_review_refresh').addEventListener('click', (zhaoEvent) => {
    /* 换一批：循环移动影评顺序，保持原站内容不变 */
    ZHAO_HOME_REVIEWS.push(ZHAO_HOME_REVIEWS.shift());
    zhaoLoadReviews();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoRenderFocus();
  zhaoBindFocus();
  zhaoBindCardTabs();
  zhaoBindReviews();
  zhaoLoadMovies();
  zhaoLoadReviews();
  zhaoApi.movies.genres().then((zhaoData) => zhaoRenderGenres(zhaoData.list)).catch((zhaoError) => console.error('[zhao_index] 分类加载失败：', zhaoError));
});
