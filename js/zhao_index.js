/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_index.js（首页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：首页交互与数据渲染。职责：
 *       1. 读取热门电影接口，渲染顶部焦点轮播（自动播放 / 左右切换 / 指示点 / 悬停暂停）
 *       2. 电影、图书推荐选项卡切换并渲染卡片
 *       3. 电影口碑榜、分类入口、统计数字滚动动画
 *       4. Canvas 粒子背景动画
 */

const zhaoIndexState = {
  heroList: [],
  heroIndex: 0,
  heroTimer: null,
  movieSort: 'hot',
  bookSort: 'hot'
};

/* ============================================================
   一、顶部轮播
   ============================================================ */
function zhaoHeroSlideHtml(zhaoItem, zhaoIndex, zhaoList) {
  const zhaoNext = zhaoList[(zhaoIndex + 1) % zhaoList.length];
  const zhaoActive = zhaoIndex === 0 ? ' is_active' : '';
  return `
    <article class="zhao_hero_slide${zhaoActive}" data-index="${zhaoIndex}">
      <div class="zhao_hero_text">
        <span class="zhao_hero_badge">${zhaoIcon('star')} 豆瓣高分 · 推荐第 ${zhaoIndex + 1} 位</span>
        <h1 class="zhao_hero_title">${zhaoEscape(zhaoItem.title)}</h1>
        <p class="zhao_hero_subtitle">${zhaoEscape(zhaoItem.original_title || '')}</p>
        <div class="zhao_hero_meta">
          <span class="zhao_hero_rating">${Number(zhaoItem.rating).toFixed(1)}<small>/10</small></span>
          <span>${zhaoIcon('film')}${zhaoEscape(zhaoItem.genres || '')}</span>
          <span>${zhaoIcon('clock')}${zhaoEscape(zhaoItem.year)} 年</span>
          ${zhaoItem.duration ? `<span>${zhaoEscape(zhaoItem.duration)} 分钟</span>` : ''}
          ${zhaoItem.rating_count ? `<span>${zhaoIcon('star')}${zhaoFormatCount(zhaoItem.rating_count)} 人评价</span>` : ''}
        </div>
        <p class="zhao_hero_desc">${zhaoEscape(zhaoItem.summary || '')}</p>
        <div class="zhao_hero_actions">
          <a class="zhao_btn" href="movie-detail.html?id=${zhaoItem.movie_id}">${zhaoIcon('play')}查看详情</a>
          <button class="zhao_btn is_ghost" type="button" data-fav="${zhaoItem.movie_id}">${zhaoIcon('heart')}加入收藏</button>
        </div>
      </div>
      <div class="zhao_hero_stage">
        ${zhaoNext ? `<img class="zhao_hero_poster is_back" src="${zhaoEscape(zhaoNext.cover)}" alt="${zhaoEscape(zhaoNext.title)}海报">` : ''}
        <img class="zhao_hero_poster is_front" src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报">
      </div>
    </article>`;
}

function zhaoRenderHero(zhaoList) {
  const zhaoHost = document.getElementById('zhao_hero_slides');
  const zhaoDots = document.getElementById('zhao_hero_dots');
  if (!zhaoHost || !zhaoDots) {
    return;
  }
  zhaoIndexState.heroList = zhaoList;
  zhaoIndexState.heroIndex = 0;
  zhaoHost.innerHTML = zhaoList.map((zhaoItem, zhaoIndex) => zhaoHeroSlideHtml(zhaoItem, zhaoIndex, zhaoList)).join('');
  zhaoDots.innerHTML = zhaoList
    .map((zhaoItem, zhaoIndex) => `<button class="zhao_hero_dot${zhaoIndex === 0 ? ' is_active' : ''}" type="button" data-dot="${zhaoIndex}" aria-label="切换到第 ${zhaoIndex + 1} 张"></button>`)
    .join('');
  zhaoStartHeroTimer();
}

function zhaoSwitchHero(zhaoIndex) {
  const zhaoSlides = document.querySelectorAll('.zhao_hero_slide');
  const zhaoDots = document.querySelectorAll('.zhao_hero_dot');
  if (!zhaoSlides.length) {
    return;
  }
  const zhaoTotal = zhaoSlides.length;
  zhaoIndexState.heroIndex = (zhaoIndex + zhaoTotal) % zhaoTotal;
  zhaoSlides.forEach((zhaoSlide, zhaoI) => {
    zhaoSlide.classList.toggle('is_active', zhaoI === zhaoIndexState.heroIndex);
  });
  zhaoDots.forEach((zhaoDot, zhaoI) => {
    zhaoDot.classList.toggle('is_active', zhaoI === zhaoIndexState.heroIndex);
  });
}

function zhaoStartHeroTimer() {
  clearInterval(zhaoIndexState.heroTimer);
  zhaoIndexState.heroTimer = setInterval(() => {
    zhaoSwitchHero(zhaoIndexState.heroIndex + 1);
  }, 5500);
}

function zhaoBindHero() {
  const zhaoHero = document.getElementById('zhao_hero');
  if (!zhaoHero) {
    return;
  }
  document.getElementById('zhao_hero_prev').addEventListener('click', () => {
    zhaoSwitchHero(zhaoIndexState.heroIndex - 1);
    zhaoStartHeroTimer();
  });
  document.getElementById('zhao_hero_next').addEventListener('click', () => {
    zhaoSwitchHero(zhaoIndexState.heroIndex + 1);
    zhaoStartHeroTimer();
  });
  document.getElementById('zhao_hero_dots').addEventListener('click', (zhaoEvent) => {
    const zhaoDot = zhaoEvent.target.closest('[data-dot]');
    if (zhaoDot) {
      zhaoSwitchHero(Number(zhaoDot.dataset.dot));
      zhaoStartHeroTimer();
    }
  });
  // 悬停暂停自动轮播
  zhaoHero.addEventListener('mouseenter', () => clearInterval(zhaoIndexState.heroTimer));
  zhaoHero.addEventListener('mouseleave', zhaoStartHeroTimer);
  // 收藏按钮（事件委托）
  zhaoHero.addEventListener('click', async (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-fav]');
    if (!zhaoBtn) {
      return;
    }
    if (!zhaoRequireLogin()) {
      return;
    }
    zhaoBtn.disabled = true;
    try {
      const zhaoData = await zhaoApi.favorite.toggle(Number(zhaoBtn.dataset.fav), 'movie');
      zhaoBtn.innerHTML = `${zhaoIcon('heart')}${zhaoData.favorited ? '已收藏' : '加入收藏'}`;
      zhaoToast(zhaoData.favorited ? '已加入我的收藏' : '已取消收藏');
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '操作失败，请稍后重试', 'error');
    } finally {
      zhaoBtn.disabled = false;
    }
  });
}

async function zhaoInitHero() {
  zhaoBindHero();
  try {
    const zhaoData = await zhaoApi.movies.hot(5);
    zhaoRenderHero(zhaoData.list);
  } catch (zhaoError) {
    const zhaoHost = document.getElementById('zhao_hero_slides');
    if (zhaoHost) {
      zhaoHost.innerHTML = `
        <div class="zhao_hero_slide is_active">
          <div class="zhao_hero_text">
            <span class="zhao_hero_badge">数据加载失败</span>
            <h1 class="zhao_hero_title">暂时没有拿到推荐内容</h1>
            <p class="zhao_hero_desc">请先启动后端服务（在 backend 目录执行 node server.js），或确认 data 目录下的静态演示数据存在。</p>
          </div>
        </div>`;
    }
    console.error('[zhao_index] 轮播数据加载失败：', zhaoError);
  }
}

/* ============================================================
   二、卡片渲染
   ============================================================ */
function zhaoSkeletonGrid(zhaoCount = 6) {
  return Array.from({ length: zhaoCount }, () => '<div class="zhao_skeleton" style="height: 236px;"></div>').join('');
}

function zhaoMovieCardHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_movie_card zhao_reveal" href="movie-detail.html?id=${zhaoItem.movie_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_movie_poster">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
        <span class="zhao_movie_rating">${Number(zhaoItem.rating).toFixed(1)}</span>
        <div class="zhao_movie_hover"><span>${zhaoIcon('play')}查看详情</span></div>
      </div>
      <h3 class="zhao_movie_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_movie_meta">${zhaoEscape(zhaoItem.year)} · ${zhaoEscape(zhaoItem.region)} · ${zhaoEscape(String(zhaoItem.genres).split('/')[0].trim())}</p>
    </a>`;
}

function zhaoBookCardHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_book_card zhao_reveal" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_book_cover">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      </div>
      <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_book_author">${zhaoEscape(zhaoItem.author)}</p>
      <p class="zhao_book_rating">${Number(zhaoItem.rating).toFixed(1)} ${zhaoIcon('star')}</p>
    </a>`;
}

function zhaoRenderMovieGrid(zhaoList) {
  const zhaoGrid = document.getElementById('zhao_movie_grid');
  zhaoGrid.innerHTML = zhaoList.length
    ? zhaoList.map((zhaoItem, zhaoIndex) => zhaoMovieCardHtml(zhaoItem, zhaoIndex)).join('')
    : '<div class="zhao_empty" style="grid-column: 1 / -1;">暂无电影数据</div>';
  zhaoInitReveal(zhaoGrid);
}

function zhaoRenderBookGrid(zhaoList) {
  const zhaoGrid = document.getElementById('zhao_book_grid');
  zhaoGrid.innerHTML = zhaoList.length
    ? zhaoList.map((zhaoItem, zhaoIndex) => zhaoBookCardHtml(zhaoItem, zhaoIndex)).join('')
    : '<div class="zhao_empty" style="grid-column: 1 / -1;">暂无图书数据</div>';
  zhaoInitReveal(zhaoGrid);
}

/* ============================================================
   三、选项卡与数据加载
   ============================================================ */
function zhaoBindTabs(zhaoTabsId, zhaoOnChange) {
  const zhaoTabs = document.getElementById(zhaoTabsId);
  if (!zhaoTabs) {
    return;
  }
  zhaoTabs.addEventListener('click', (zhaoEvent) => {
    const zhaoTab = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoTab || zhaoTab.classList.contains('is_active')) {
      return;
    }
    zhaoTabs.querySelectorAll('[data-sort]').forEach((zhaoNode) => zhaoNode.classList.remove('is_active'));
    zhaoTab.classList.add('is_active');
    zhaoOnChange(zhaoTab.dataset.sort);
  });
}

async function zhaoLoadMovieGrid(zhaoSkeletons = true) {
  const zhaoGrid = document.getElementById('zhao_movie_grid');
  if (zhaoSkeletons) {
    zhaoGrid.innerHTML = zhaoSkeletonGrid(12);
  }
  try {
    const zhaoData = await zhaoApi.movies.list({ page: 1, size: 12, sort: zhaoIndexState.movieSort });
    zhaoRenderMovieGrid(zhaoData.list);
  } catch (zhaoError) {
    zhaoGrid.innerHTML = '<div class="zhao_empty" style="grid-column: 1 / -1;">电影数据加载失败，请稍后重试</div>';
    console.error('[zhao_index] 电影列表加载失败：', zhaoError);
  }
}

async function zhaoLoadBookGrid(zhaoSkeletons = true) {
  const zhaoGrid = document.getElementById('zhao_book_grid');
  if (zhaoSkeletons) {
    zhaoGrid.innerHTML = zhaoSkeletonGrid(12);
  }
  try {
    const zhaoData = await zhaoApi.books.list({ page: 1, size: 12, sort: zhaoIndexState.bookSort });
    zhaoRenderBookGrid(zhaoData.list);
  } catch (zhaoError) {
    zhaoGrid.innerHTML = '<div class="zhao_empty" style="grid-column: 1 / -1;">图书数据加载失败，请稍后重试</div>';
    console.error('[zhao_index] 图书列表加载失败：', zhaoError);
  }
}

/* ============================================================
   四、口碑榜 / 分类 / 统计数字
   ============================================================ */
function zhaoRenderRank(zhaoList) {
  const zhaoHost = document.getElementById('zhao_rank_list');
  zhaoHost.innerHTML = zhaoList
    .map((zhaoItem, zhaoIndex) => `
      <a class="zhao_rank_item" href="movie-detail.html?id=${zhaoItem.movie_id}">
        <span class="zhao_rank_no">${zhaoIndex + 1}</span>
        <img class="zhao_rank_thumb" src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
        <div class="zhao_rank_body">
          <div class="zhao_rank_title">${zhaoEscape(zhaoItem.title)}</div>
          <div class="zhao_rank_meta">${zhaoEscape(zhaoItem.year)} · ${zhaoEscape(String(zhaoItem.genres).split('/')[0].trim())}</div>
        </div>
        <span class="zhao_rank_score">${Number(zhaoItem.rating).toFixed(1)}</span>
      </a>`)
    .join('');
}

function zhaoRenderGenres(zhaoList) {
  const zhaoHost = document.getElementById('zhao_genre_list');
  zhaoHost.innerHTML = zhaoList
    .slice(0, 12)
    .map((zhaoItem) => `
      <a class="zhao_genre" href="movie.html?genre=${encodeURIComponent(zhaoItem.name)}">
        ${zhaoEscape(zhaoItem.name)}<small>${zhaoItem.count} 部</small>
      </a>`)
    .join('');
}

/** 数字滚动动画 */
function zhaoCountUp(zhaoKey, zhaoTarget) {
  const zhaoNode = document.querySelector(`[data-stat="${zhaoKey}"]`);
  if (!zhaoNode) {
    return;
  }
  const zhaoStartTime = performance.now();
  const zhaoDuration = 1200;
  const zhaoFormat = (zhaoValue) => (zhaoTarget >= 10000 ? zhaoFormatCount(zhaoValue) : String(Math.round(zhaoValue)));
  const zhaoTick = (zhaoNow) => {
    const zhaoProgress = Math.min((zhaoNow - zhaoStartTime) / zhaoDuration, 1);
    const zhaoEased = 1 - (1 - zhaoProgress) ** 3;
    zhaoNode.textContent = zhaoFormat(zhaoTarget * zhaoEased);
    if (zhaoProgress < 1) {
      requestAnimationFrame(zhaoTick);
    }
  };
  requestAnimationFrame(zhaoTick);
}

async function zhaoLoadStats() {
  try {
    const [zhaoMovies, zhaoBooks, zhaoGenres] = await Promise.all([
      zhaoApi.movies.list({ page: 1, size: 50 }),
      zhaoApi.books.list({ page: 1, size: 50 }),
      zhaoApi.movies.genres()
    ]);
    const zhaoRatingTotal = zhaoMovies.list.reduce((zhaoSum, zhaoItem) => zhaoSum + (Number(zhaoItem.rating_count) || 0), 0);
    zhaoCountUp('movies', zhaoMovies.total);
    zhaoCountUp('books', zhaoBooks.total);
    zhaoCountUp('genres', zhaoGenres.list.length);
    zhaoCountUp('ratings', zhaoRatingTotal);
  } catch (zhaoError) {
    console.error('[zhao_index] 统计数据加载失败：', zhaoError);
  }
}

async function zhaoLoadRank() {
  try {
    const zhaoData = await zhaoApi.movies.list({ page: 1, size: 10, sort: 'rating' });
    zhaoRenderRank(zhaoData.list);
  } catch (zhaoError) {
    document.getElementById('zhao_rank_list').innerHTML = '<div class="zhao_empty" style="grid-column: span 2;">榜单加载失败</div>';
    console.error('[zhao_index] 口碑榜加载失败：', zhaoError);
  }
}

/* ============================================================
   五、友邻广播（短评 + 观看标记 + 收藏 合成的时间流）
   ============================================================ */
const zhaoFeedState = { page: 1, size: 8, total: 0, pages: 1 };

/** 行为文案：按广播类型与观看状态给出豆瓣式措辞 */
function zhaoFeedActionText(zhaoItem) {
  const zhaoIsBook = zhaoItem.item_type === 'book';
  if (zhaoItem.kind === 'review') {
    return '评价了';
  }
  if (zhaoItem.kind === 'favorite') {
    return '收藏了';
  }
  if (zhaoItem.status === 'wish') {
    return zhaoIsBook ? '想读' : '想看';
  }
  if (zhaoItem.status === 'doing') {
    return zhaoIsBook ? '在读' : '在看';
  }
  return zhaoIsBook ? '读过' : '看过';
}

function zhaoFeedItemHtml(zhaoItem) {
  const zhaoHref = `${zhaoItem.item_type === 'book' ? 'book-detail' : 'movie-detail'}.html?id=${zhaoItem.item_id}`;
  const zhaoScoreHtml = zhaoItem.score ? `<span class="zhao_feed_stars">${zhaoStars(zhaoItem.score)}</span>` : '';
  const zhaoTextHtml = zhaoItem.content ? `<p class="zhao_feed_text">${zhaoEscape(zhaoItem.content)}</p>` : '';
  const zhaoCoverHtml = zhaoItem.cover
    ? `<a class="zhao_feed_cover" href="${zhaoHref}" aria-label="${zhaoEscape(zhaoItem.title)}"><img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy"></a>`
    : '';
  return `
    <article class="zhao_feed_item">
      <img class="zhao_feed_avatar" src="${zhaoEscape(zhaoItem.avatar || 'images/avatar/avatar-default.svg')}" alt="${zhaoEscape(zhaoItem.nickname)}头像" loading="lazy">
      <div class="zhao_feed_body">
        <p class="zhao_feed_line">
          <span class="zhao_feed_user">${zhaoEscape(zhaoItem.nickname)}</span>
          <span class="zhao_feed_action">${zhaoFeedActionText(zhaoItem)}</span>
          <a class="zhao_feed_title" href="${zhaoHref}">《${zhaoEscape(zhaoItem.title)}》</a>
          ${zhaoScoreHtml}
          <span class="zhao_feed_time">${zhaoTimeAgo(zhaoItem.created_at)}</span>
        </p>
        ${zhaoTextHtml}
      </div>
      ${zhaoCoverHtml}
    </article>`;
}

async function zhaoLoadFeed(zhaoPage = 1) {
  const zhaoHost = document.getElementById('zhao_feed_list');
  if (!zhaoHost) {
    return;
  }
  try {
    const zhaoData = await zhaoApi.feed.list({ page: zhaoPage, size: zhaoFeedState.size });
    zhaoFeedState.page = zhaoData.page;
    zhaoFeedState.total = zhaoData.total;
    zhaoFeedState.pages = Math.max(1, Math.ceil(zhaoData.total / zhaoData.size));
    zhaoHost.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem) => zhaoFeedItemHtml(zhaoItem)).join('')
      : '<div class="zhao_empty" style="grid-column: span 2;">还没有友邻广播</div>';
    // 换一批时重放一次淡入动画
    zhaoHost.classList.remove('is_switching');
    void zhaoHost.offsetWidth;
    zhaoHost.classList.add('is_switching');
  } catch (zhaoError) {
    zhaoHost.innerHTML = '<div class="zhao_empty" style="grid-column: span 2;">广播加载失败，请稍后重试</div>';
    console.error('[zhao_index] 友邻广播加载失败：', zhaoError);
  }
}

function zhaoBindFeed() {
  const zhaoBtn = document.getElementById('zhao_feed_refresh');
  if (!zhaoBtn) {
    return;
  }
  zhaoBtn.addEventListener('click', async () => {
    if (zhaoBtn.disabled) {
      return;
    }
    zhaoBtn.disabled = true;
    const zhaoNext = zhaoFeedState.page >= zhaoFeedState.pages ? 1 : zhaoFeedState.page + 1;
    await zhaoLoadFeed(zhaoNext);
    zhaoBtn.disabled = false;
  });
}

/* ============================================================
   六、Canvas 粒子背景
   ============================================================ */
function zhaoInitCanvas() {
  const zhaoCanvas = document.getElementById('zhao_hero_canvas');
  if (!zhaoCanvas || !zhaoCanvas.getContext) {
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const zhaoCtx = zhaoCanvas.getContext('2d');
  let zhaoWidth = 0;
  let zhaoHeight = 0;
  let zhaoParticles = [];
  let zhaoRaf = 0;

  const zhaoResize = () => {
    const zhaoRect = zhaoCanvas.getBoundingClientRect();
    const zhaoDpr = window.devicePixelRatio || 1;
    zhaoWidth = zhaoRect.width;
    zhaoHeight = zhaoRect.height;
    zhaoCanvas.width = zhaoWidth * zhaoDpr;
    zhaoCanvas.height = zhaoHeight * zhaoDpr;
    zhaoCtx.setTransform(zhaoDpr, 0, 0, zhaoDpr, 0, 0);
    const zhaoCount = Math.min(80, Math.max(36, Math.round(zhaoWidth / 18)));
    zhaoParticles = Array.from({ length: zhaoCount }, () => ({
      x: Math.random() * zhaoWidth,
      y: Math.random() * zhaoHeight,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.8 + 0.7
    }));
  };

  const zhaoDraw = () => {
    zhaoCtx.clearRect(0, 0, zhaoWidth, zhaoHeight);
    zhaoParticles.forEach((zhaoDot) => {
      zhaoDot.x += zhaoDot.vx;
      zhaoDot.y += zhaoDot.vy;
      if (zhaoDot.x < 0 || zhaoDot.x > zhaoWidth) {
        zhaoDot.vx *= -1;
      }
      if (zhaoDot.y < 0 || zhaoDot.y > zhaoHeight) {
        zhaoDot.vy *= -1;
      }
      zhaoCtx.beginPath();
      zhaoCtx.arc(zhaoDot.x, zhaoDot.y, zhaoDot.r, 0, Math.PI * 2);
      zhaoCtx.fillStyle = 'rgba(126, 227, 154, 0.55)';
      zhaoCtx.fill();
    });
    for (let zhaoI = 0; zhaoI < zhaoParticles.length; zhaoI += 1) {
      for (let zhaoJ = zhaoI + 1; zhaoJ < zhaoParticles.length; zhaoJ += 1) {
        const zhaoA = zhaoParticles[zhaoI];
        const zhaoB = zhaoParticles[zhaoJ];
        const zhaoDistance = Math.hypot(zhaoA.x - zhaoB.x, zhaoA.y - zhaoB.y);
        if (zhaoDistance < 130) {
          zhaoCtx.beginPath();
          zhaoCtx.moveTo(zhaoA.x, zhaoA.y);
          zhaoCtx.lineTo(zhaoB.x, zhaoB.y);
          zhaoCtx.strokeStyle = `rgba(126, 227, 154, ${0.16 * (1 - zhaoDistance / 130)})`;
          zhaoCtx.lineWidth = 0.7;
          zhaoCtx.stroke();
        }
      }
    }
    zhaoRaf = requestAnimationFrame(zhaoDraw);
  };

  zhaoResize();
  zhaoDraw();
  window.addEventListener('resize', zhaoResize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(zhaoRaf);
    } else {
      zhaoRaf = requestAnimationFrame(zhaoDraw);
    }
  });
}

/* ============================================================
   七、页面初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhaoInitCanvas();
  zhaoInitHero();
  zhaoLoadStats();
  zhaoLoadFeed();
  zhaoBindFeed();
  zhaoLoadMovieGrid();
  zhaoLoadBookGrid();
  zhaoLoadRank();

  zhaoApi.movies
    .genres()
    .then((zhaoData) => zhaoRenderGenres(zhaoData.list))
    .catch((zhaoError) => {
      document.getElementById('zhao_genre_list').innerHTML = '<div class="zhao_empty">分类加载失败</div>';
      console.error('[zhao_index] 分类加载失败：', zhaoError);
    });

  zhaoBindTabs('zhao_movie_tabs', (zhaoSorted) => {
    zhaoIndexState.movieSort = zhaoSorted;
    zhaoLoadMovieGrid();
  });
  zhaoBindTabs('zhao_book_tabs', (zhaoSorted) => {
    zhaoIndexState.bookSort = zhaoSorted;
    zhaoLoadBookGrid();
  });
});
