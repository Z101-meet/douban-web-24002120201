/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_game.js
 * 创建时间：2026-12-18  最后修改：2026-12-20
 * 大模型：Kimi-K3.1-Pro
 * 说明：游戏频道本地演示数据、平台筛选、关键词搜索与榜单渲染
 */

const zhaoGameState = { platform: '全部', listPage: 0 };
const ZHAO_GAME_LIST_PAGE_SIZE = 6;

const ZHAO_GAME_HOT = [
  { title: '侠盗猎车手6', rating: 8.7, cover: 'images/game/hot-gm-01.jpg', platforms: ['PC', 'PS5', 'Xbox'] },
  { title: '影之刃零', rating: 9.3, cover: 'images/game/hot-gm-02.jpg', platforms: ['PC', 'PS5'] },
  { title: '双人成行', rating: 9.7, cover: 'images/game/hot-gm-03.jpg', platforms: ['PC', 'PS5', 'Xbox', 'Switch 2'] },
  { title: '塞尔达传说 时之笛', rating: 9.6, cover: 'images/game/hot-gm-04.jpg', platforms: ['Switch 2'] },
  { title: '塞尔达传说 旷野之息', rating: 9.8, cover: 'images/game/hot-gm-05.jpg', platforms: ['Switch 2'] },
  { title: '巴别塔圣歌', rating: 9.4, cover: 'images/game/hot-gm-06.jpg', platforms: ['PC', 'Switch 2'] },
  { title: '双影奇境', rating: 9.5, cover: 'images/game/hot-gm-07.jpg', platforms: ['PC', 'PS5', 'Xbox'] },
  { title: '星露谷物语', rating: 9.5, cover: 'images/game/hot-gm-08.jpg', platforms: ['PC', 'Switch 2', '手游'] },
  { title: '银松镇', rating: 8.5, cover: 'images/game/hot-gm-09.jpg', platforms: ['PC'] },
  { title: '双人成行2', rating: null, cover: 'images/game/hot-gm-10.jpg', platforms: ['PC', 'PS5'] }
];

const ZHAO_GAME_NEW = [
  { title: '异人之下', rating: null, cover: 'images/game/recent-gm-01.jpg', platforms: ['PC', '手游'], date: '2026-12-17' },
  { title: '不一样的合成：生生不息', rating: null, cover: 'images/game/recent-gm-02.jpg', platforms: ['PC'], date: '2026-12-17' },
  { title: '灰石码头', rating: null, cover: 'images/game/recent-gm-03.jpg', platforms: ['PC'], date: '2026-12-17' },
  { title: '芙娅之魂', rating: null, cover: 'images/game/recent-gm-04.jpg', platforms: ['手游'], date: '2026-12-17' },
  { title: '哦莫！美女们的闪婚修罗场', rating: null, cover: 'images/game/recent-gm-05.jpg', platforms: ['PC'], date: '2026-12-17' }
];

const ZHAO_GAME_UPCOMING = [
  { title: '扫雷增量', rating: null, cover: 'images/game/cover-gm-01.jpg', platforms: ['PC'], date: '2026-12-19' },
  { title: '魏识的夜晚', rating: null, cover: 'images/game/cover-gm-02.jpg', platforms: ['PC'], date: '2026-12-23' },
  { title: '抱歉，只有我一个男嘉宾', rating: null, cover: 'images/game/cover-gm-03.jpg', platforms: ['PC'], date: '2026-12-24' },
  { title: '波斯王子6', rating: null, cover: 'images/game/upcoming-gm-04.jpg', platforms: ['PC', 'PS5'], date: '2026-12-31' },
  { title: '云景镇', rating: null, cover: 'images/game/upcoming-gm-05.jpg', platforms: ['PC', 'Switch 2'], date: '2026-12-31' }
];

const ZHAO_GAME_LISTS = [
  { title: '豆瓣游戏TOP500', followers: 7087, cover: 'images/game/list-gm-01.jpg' },
  { title: '推荐给手残文艺青年的游戏', followers: 18802, cover: 'images/game/list-gm-02.jpg' },
  { title: '已汉化乙女游戏', followers: 5101, cover: 'images/game/list-gm-03.jpg' },
  { title: '那些可以百合的游戏', followers: 1306, cover: 'images/game/list-gm-04.jpg' },
  { title: '第九艺术', followers: 23693, cover: 'images/game/list-gm-05.jpg' },
  { title: '有生之年非玩不可的1001款游戏', followers: 14824, cover: 'images/game/list-gm-06.jpg' },
  { title: 'IGN史上满分游戏', followers: 4079, cover: 'images/game/game-gm-01.jpg' },
  { title: '第九艺术之我见', followers: 7794, cover: 'images/game/game-gm-02.jpg' },
  { title: '豆瓣游戏评价人数排行', followers: 700, cover: 'images/game/game-gm-03.jpg' },
  { title: '一天只玩两小时游戏你会玩什么？', followers: 4280, cover: 'images/game/game-gm-04.jpg' },
  { title: '经典主机游戏补完计划', followers: 9652, cover: 'images/game/game-gm-05.jpg' },
  { title: '高分神作清单', followers: 12840, cover: 'images/game/game-top-gm-01.jpg' }
];

const ZHAO_GAME_TOP = [
  { title: '塞尔达传说 旷野之息', rating: 9.8, cover: 'images/game/top-gm-01.jpg', platforms: ['Switch 2'] },
  { title: '塞尔达传说 旷野之息 - 英杰们的诗篇', rating: 9.8, cover: 'images/game/game-top-gm-02.jpg', platforms: ['Switch 2'] },
  { title: '潜伏之赤途', rating: 9.7, cover: 'images/game/cover-gm-04.jpg', platforms: ['PC'] },
  { title: '巫师3：狂猎 血与酒', rating: 9.7, cover: 'images/game/cover-gm-05.jpg', platforms: ['PC', 'PS5', 'Xbox'] },
  { title: '荒野大镖客：救赎2', rating: 9.7, cover: 'images/game/cover-gm-06.jpg', platforms: ['PC', 'PS5', 'Xbox'] },
  { title: '锈湖：根源', rating: 9.7, cover: 'images/game/cover-gm-07.jpg', platforms: ['PC', '手游'] },
  { title: '巫师3：狂猎 石之心', rating: 9.7, cover: 'images/game/cover-gm-08.jpg', platforms: ['PC', 'PS5', 'Xbox'] },
  { title: '半条命：爱莉克斯', rating: 9.7, cover: 'images/game/cover-gm-09.jpg', platforms: ['PC'] },
  { title: '重装机兵', rating: 9.7, cover: 'images/game/cover-gm-10.jpg', platforms: ['Switch 2'] },
  { title: '双人成行', rating: 9.7, cover: 'images/game/top-gm-10.jpg', platforms: ['PC', 'PS5', 'Xbox', 'Switch 2'] }
];

function zhaoGameKeyword() {
  return (new URLSearchParams(window.location.search).get('kw') || '').trim().toLowerCase();
}

function zhaoGameMatches(zhaoItem) {
  const zhaoKeyword = zhaoGameKeyword();
  return !zhaoKeyword || zhaoItem.title.toLowerCase().includes(zhaoKeyword);
}

function zhaoGameLink(zhaoTitle) {
  return `game.html?kw=${encodeURIComponent(zhaoTitle)}#zhao_game_hot`;
}

function zhaoGameCoverHtml(zhaoItem) {
  if (zhaoItem.cover) {
    return `<img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">`;
  }
  const zhaoColors = ['#34465b', '#765044', '#405f52', '#67507b', '#736535', '#4b5668'];
  const zhaoColor = zhaoColors[zhaoItem.title.length % zhaoColors.length];
  return `<span class="zhao_game_text_cover" style="--zhao-game-fallback:${zhaoColor}">${zhaoEscape(zhaoItem.title)}</span>`;
}

function zhaoGameCardHtml(zhaoItem, zhaoIndex, zhaoRank = false) {
  const zhaoRating = zhaoItem.rating
    ? `<div class="zhao_game_rating"><span>★★★★★</span><b>${zhaoItem.rating.toFixed(1)}</b></div>`
    : '<div class="zhao_game_rating is_empty">暂无评分</div>';
  const zhaoPlatforms = zhaoItem.platforms.map((zhaoPlatform) => `<span>${zhaoPlatform}</span>`).join('');
  return `
    <article class="zhao_game_card${zhaoRank ? ' is_ranked' : ''}">
      ${zhaoRank ? `<span class="zhao_game_rank_badge">${zhaoIndex + 1}</span>` : ''}
      <a class="zhao_game_cover" href="${zhaoGameLink(zhaoItem.title)}">${zhaoGameCoverHtml(zhaoItem)}</a>
      <a class="zhao_game_card_title" href="${zhaoGameLink(zhaoItem.title)}">${zhaoEscape(zhaoItem.title)}</a>
      ${zhaoRating}
      <div class="zhao_game_platforms">${zhaoPlatforms}</div>
      ${zhaoItem.date ? `<time>${zhaoItem.date}</time>` : ''}
    </article>`;
}

function zhaoRenderGameHot() {
  const zhaoList = ZHAO_GAME_HOT.filter((zhaoItem) => (zhaoGameKeyword() || zhaoGameState.platform === '全部' || zhaoItem.platforms.includes(zhaoGameState.platform)) && zhaoGameMatches(zhaoItem));
  document.getElementById('zhao_game_hot_grid').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoItem, zhaoIndex) => zhaoGameCardHtml(zhaoItem, zhaoIndex)).join('')
    : '<div class="zhao_empty">该平台暂无匹配游戏</div>';
}

function zhaoRenderGameRecent() {
  const zhaoNewList = ZHAO_GAME_NEW.filter(zhaoGameMatches);
  const zhaoUpcomingList = ZHAO_GAME_UPCOMING.filter(zhaoGameMatches);
  document.getElementById('zhao_game_new_grid').innerHTML = zhaoNewList.length
    ? zhaoNewList.map((zhaoItem, zhaoIndex) => zhaoGameCardHtml(zhaoItem, zhaoIndex)).join('')
    : '<div class="zhao_empty">没有匹配的新作</div>';
  document.getElementById('zhao_game_upcoming_grid').innerHTML = zhaoUpcomingList.length
    ? zhaoUpcomingList.map((zhaoItem, zhaoIndex) => zhaoGameCardHtml(zhaoItem, zhaoIndex)).join('')
    : '<div class="zhao_empty">没有匹配的待发布游戏</div>';
}

function zhaoRenderGameLists() {
  const zhaoList = ZHAO_GAME_LISTS.filter(zhaoGameMatches);
  const zhaoPages = Math.max(1, Math.ceil(zhaoList.length / ZHAO_GAME_LIST_PAGE_SIZE));
  if (zhaoGameState.listPage > zhaoPages - 1) {
    zhaoGameState.listPage = 0;
  }
  const zhaoStart = zhaoGameState.listPage * ZHAO_GAME_LIST_PAGE_SIZE;
  const zhaoPageList = zhaoList.slice(zhaoStart, zhaoStart + ZHAO_GAME_LIST_PAGE_SIZE);
  document.getElementById('zhao_game_list_grid').innerHTML = zhaoPageList.length
    ? zhaoPageList.map((zhaoItem) => `
      <a class="zhao_game_list_card" href="${zhaoGameLink(zhaoItem.title)}">
        <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy">
        <span><b>${zhaoEscape(zhaoItem.title)}</b><small>${zhaoItem.followers}人关注</small></span>
      </a>`).join('')
    : '<div class="zhao_empty">没有匹配的豆列</div>';
  const zhaoPageText = document.getElementById('zhao_game_list_page');
  if (zhaoPageText) {
    zhaoPageText.textContent = `${zhaoGameState.listPage + 1} / ${zhaoPages}`;
  }
  const zhaoPager = document.getElementById('zhao_game_list_pager');
  if (zhaoPager) {
    zhaoPager.dataset.pages = String(zhaoPages);
    zhaoPager.dataset.page = String(zhaoGameState.listPage);
  }
}

function zhaoRenderGameTop() {
  const zhaoList = ZHAO_GAME_TOP.filter(zhaoGameMatches);
  document.getElementById('zhao_game_top_grid').innerHTML = zhaoList.length
    ? zhaoList.map((zhaoItem, zhaoIndex) => zhaoGameCardHtml(zhaoItem, zhaoIndex, true)).join('')
    : '<div class="zhao_empty">没有匹配的高分游戏</div>';
}

function zhaoRenderGameAll() {
  zhaoRenderGameHot();
  zhaoRenderGameRecent();
  zhaoRenderGameLists();
  zhaoRenderGameTop();
}

document.addEventListener('DOMContentLoaded', () => {
  if (ZHAO_PAGE !== 'game') {
    return;
  }
  zhaoRenderGameAll();
  document.getElementById('zhao_game_platform_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-platform]');
    if (!zhaoButton) {
      return;
    }
    zhaoGameState.platform = zhaoButton.dataset.platform;
    document.querySelectorAll('[data-platform]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoRenderGameHot();
  });
  const zhaoPager = document.getElementById('zhao_game_list_pager');
  if (zhaoPager) {
    zhaoPager.addEventListener('click', (zhaoEvent) => {
      const zhaoButton = zhaoEvent.target.closest('[data-list-page]');
      if (!zhaoButton) {
        return;
      }
      const zhaoPages = Number(zhaoPager.dataset.pages || 1);
      const zhaoStep = zhaoButton.dataset.listPage === 'next' ? 1 : -1;
      zhaoGameState.listPage = Math.min(zhaoPages - 1, Math.max(0, zhaoGameState.listPage + zhaoStep));
      zhaoRenderGameLists();
    });
  }
});
