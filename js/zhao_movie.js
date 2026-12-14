/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_movie.js（电影列表页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：电影列表页。职责：
 *       1. 读取 URL 参数（genre / sort / page）初始化筛选状态
 *       2. 分类筛选、排序切换、分页加载（统一走 zhaoApi.movies.list 接口）
 *       3. 筛选或翻页后同步地址栏参数，方便刷新与分享
 */

const zhaoMovieState = {
  page: 1,
  size: 10,
  sort: 'latest',
  genre: '',
  total: 0
};

/** 从地址栏读取初始筛选条件 */
function zhaoInitMovieState() {
  const zhaoParams = new URLSearchParams(window.location.search);
  const zhaoSort = zhaoParams.get('sort');
  zhaoMovieState.genre = zhaoParams.get('genre') || '';
  zhaoMovieState.sort = ['latest', 'rating', 'hot'].includes(zhaoSort) ? zhaoSort : 'latest';
  zhaoMovieState.page = Math.max(1, Number(zhaoParams.get('page')) || 1);
}

/** 把当前筛选状态写回地址栏（不刷新页面） */
function zhaoSyncMovieUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoMovieState.genre) {
    zhaoParams.set('genre', zhaoMovieState.genre);
  }
  if (zhaoMovieState.sort !== 'latest') {
    zhaoParams.set('sort', zhaoMovieState.sort);
  }
  if (zhaoMovieState.page > 1) {
    zhaoParams.set('page', zhaoMovieState.page);
  }
  const zhaoQueryText = zhaoParams.toString();
  history.replaceState(null, '', `movie.html${zhaoQueryText ? `?${zhaoQueryText}` : ''}`);
}

/** 电影卡片模板 */
function zhaoMovieItemHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_movie_card zhao_reveal" href="movie-detail.html?id=${zhaoItem.movie_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_movie_poster">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
        <span class="zhao_movie_rating">${Number(zhaoItem.rating).toFixed(1)}</span>
        <div class="zhao_movie_hover"><span>${zhaoIcon('play')}查看详情</span></div>
      </div>
      <h3 class="zhao_movie_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_movie_meta">${zhaoEscape(zhaoItem.year)} · ${zhaoEscape(zhaoItem.region)}</p>
      <p class="zhao_stars">${zhaoStars(zhaoItem.rating)}</p>
    </a>`;
}

/** 加载列表数据并渲染 */
async function zhaoLoadMovieList(zhaoScroll = false) {
  const zhaoGrid = document.getElementById('zhao_list');
  const zhaoHint = document.getElementById('zhao_filter_hint');
  zhaoGrid.innerHTML = Array.from({ length: zhaoMovieState.size }, () => '<div class="zhao_skeleton" style="height: 236px;"></div>').join('');

  try {
    const zhaoData = await zhaoApi.movies.list({
      page: zhaoMovieState.page,
      size: zhaoMovieState.size,
      sort: zhaoMovieState.sort,
      genre: zhaoMovieState.genre
    });
    zhaoMovieState.total = zhaoData.total;
    document.getElementById('zhao_total').textContent = zhaoData.total;
    document.getElementById('zhao_banner_count').textContent = zhaoData.total;
    zhaoHint.hidden = !zhaoMovieState.genre;
    zhaoHint.textContent = zhaoMovieState.genre ? `已筛选类型：${zhaoMovieState.genre}` : '';

    zhaoGrid.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem, zhaoIndex) => zhaoMovieItemHtml(zhaoItem, zhaoIndex)).join('')
      : '<div class="zhao_empty" style="grid-column: 1 / -1;">没有符合条件的电影，换个类型试试</div>';
    zhaoInitReveal(zhaoGrid);

    zhaoRenderPagination('#zhao_pagination', zhaoData, (zhaoPage) => {
      zhaoMovieState.page = zhaoPage;
      zhaoSyncMovieUrl();
      zhaoLoadMovieList(true);
    });
    zhaoSyncMovieUrl();
    if (zhaoScroll) {
      zhaoSmoothTo('.zhao_filter_panel');
    }
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '电影列表加载失败')}</div>`;
    console.error('[zhao_movie] 列表加载失败：', zhaoError);
  }
}

/** 渲染分类筛选按钮 */
function zhaoRenderGenreFilter(zhaoList) {
  const zhaoHost = document.getElementById('zhao_genre_filter');
  const zhaoItems = [{ name: '全部', value: '' }].concat(zhaoList.map((zhaoItem) => ({ name: zhaoItem.name, value: zhaoItem.name })));
  zhaoHost.innerHTML = zhaoItems
    .map((zhaoItem) => `<button class="zhao_filter_item${zhaoItem.value === zhaoMovieState.genre ? ' is_active' : ''}" type="button" data-genre="${zhaoEscape(zhaoItem.value)}">${zhaoEscape(zhaoItem.name)}</button>`)
    .join('');
}

function zhaoBindMovieEvents() {
  document.getElementById('zhao_genre_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-genre]');
    if (!zhaoBtn || zhaoBtn.classList.contains('is_active')) {
      return;
    }
    zhaoMovieState.genre = zhaoBtn.dataset.genre;
    zhaoMovieState.page = 1;
    document.querySelectorAll('#zhao_genre_filter .zhao_filter_item').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn));
    zhaoLoadMovieList(true);
  });

  document.getElementById('zhao_sort_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoBtn || zhaoBtn.classList.contains('is_active')) {
      return;
    }
    zhaoMovieState.sort = zhaoBtn.dataset.sort;
    zhaoMovieState.page = 1;
    document.querySelectorAll('#zhao_sort_filter .zhao_filter_item').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn));
    zhaoLoadMovieList(true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoInitMovieState();
  zhaoBindMovieEvents();
  document.querySelectorAll('#zhao_sort_filter .zhao_filter_item').forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_active', zhaoNode.dataset.sort === zhaoMovieState.sort);
  });
  zhaoApi.movies
    .genres()
    .then((zhaoData) => zhaoRenderGenreFilter(zhaoData.list))
    .catch((zhaoError) => console.error('[zhao_movie] 分类加载失败：', zhaoError));
  zhaoLoadMovieList();
});
