/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_movie.js（豆瓣选电影页脚本）
 * 创建时间：2026-12-14  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：热门/最新/评分/冷门排序，地区与类型筛选，横向电影结果列表和分页；
 *       筛选条件同步 URL，数据统一通过 zhaoApi.movies.list 读取。
 */

const zhaoMovieState = {
  page: 1,
  size: 10,
  sort: '',
  genre: '',
  region: '',
  total: 0
};

function zhaoInitMovieState() {
  const zhaoParams = new URLSearchParams(window.location.search);
  const zhaoSort = zhaoParams.get('sort');
  zhaoMovieState.genre = zhaoParams.get('genre') || '';
  zhaoMovieState.region = zhaoParams.get('region') || '';
  zhaoMovieState.sort = ['latest', 'rating', 'hot', 'cold'].includes(zhaoSort) ? zhaoSort : '';
  zhaoMovieState.page = Math.max(1, Number(zhaoParams.get('page')) || 1);
}

function zhaoSyncMovieUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoMovieState.genre) {
    zhaoParams.set('genre', zhaoMovieState.genre);
  }
  if (zhaoMovieState.region) {
    zhaoParams.set('region', zhaoMovieState.region);
  }
  if (zhaoMovieState.sort) {
    zhaoParams.set('sort', zhaoMovieState.sort);
  }
  if (zhaoMovieState.page > 1) {
    zhaoParams.set('page', zhaoMovieState.page);
  }
  const zhaoQueryText = zhaoParams.toString();
  history.replaceState(null, '', `explore.html${zhaoQueryText ? `?${zhaoQueryText}` : ''}`);
}

function zhaoMovieItemHtml(zhaoItem) {
  const zhaoActors = String(zhaoItem.actors || '').split('/').slice(0, 3).join(' / ');
  return `
    <article class="zhao_movie_result_item">
      <a class="zhao_movie_result_cover" href="movie-detail.html?id=${zhaoItem.movie_id}">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
      </a>
      <div class="zhao_movie_result_body">
        <a class="zhao_movie_result_title" href="movie-detail.html?id=${zhaoItem.movie_id}">${zhaoEscape(zhaoItem.title)}</a>
        <p class="zhao_movie_result_meta">${zhaoEscape(zhaoItem.year)} / ${zhaoEscape(zhaoItem.region)} / ${zhaoEscape(zhaoItem.genres)}</p>
        <p class="zhao_movie_result_people">导演：${zhaoEscape(zhaoItem.director)}　主演：${zhaoEscape(zhaoActors)}</p>
        <p class="zhao_movie_result_rating">${zhaoStars(zhaoItem.rating)} <b>${Number(zhaoItem.rating).toFixed(1)}</b><span>${zhaoFormatCount(zhaoItem.rating_count)} 人评价</span></p>
      </div>
    </article>`;
}

async function zhaoLoadMovieList(zhaoScroll = false) {
  const zhaoGrid = document.getElementById('zhao_list');
  const zhaoHint = document.getElementById('zhao_filter_hint');
  zhaoGrid.innerHTML = Array.from({ length: 5 }, () => '<div class="zhao_skeleton" style="height: 142px; margin-bottom: 18px;"></div>').join('');

  try {
    const zhaoData = await zhaoApi.movies.list({
      page: zhaoMovieState.page,
      size: zhaoMovieState.size,
      sort: zhaoMovieState.sort,
      genre: zhaoMovieState.genre,
      region: zhaoMovieState.region
    });
    zhaoMovieState.total = zhaoData.total;
    document.getElementById('zhao_total').textContent = zhaoData.total;
    const zhaoHints = [zhaoMovieState.region, zhaoMovieState.genre].filter(Boolean);
    zhaoHint.textContent = zhaoHints.length ? `当前筛选：${zhaoHints.join(' / ')}` : '';

    zhaoGrid.innerHTML = zhaoData.list.length
      ? zhaoData.list.map(zhaoMovieItemHtml).join('')
      : '<div class="zhao_empty">没有符合条件的电影，换个筛选条件试试</div>';

    zhaoRenderPagination('#zhao_pagination', zhaoData, (zhaoPage) => {
      zhaoMovieState.page = zhaoPage;
      zhaoSyncMovieUrl();
      zhaoLoadMovieList(true);
    });
    zhaoSyncMovieUrl();
    if (zhaoScroll) {
      zhaoSmoothTo('.zhao_movie_explore_head');
    }
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty">${zhaoEscape(zhaoError.message || '电影列表加载失败')}</div>`;
    console.error('[zhao_movie] 列表加载失败：', zhaoError);
  }
}

function zhaoRenderGenreFilter(zhaoList) {
  const zhaoHost = document.getElementById('zhao_genre_filter');
  const zhaoItems = [{ name: '全部类型', value: '' }].concat(zhaoList.map((zhaoItem) => ({ name: zhaoItem.name, value: zhaoItem.name })));
  zhaoHost.innerHTML = zhaoItems
    .map((zhaoItem) => `<button class="${zhaoItem.value === zhaoMovieState.genre ? 'is_active' : ''}" type="button" data-genre="${zhaoEscape(zhaoItem.value)}">${zhaoEscape(zhaoItem.name)}</button>`)
    .join('');
}

function zhaoSetActiveFilter(zhaoSelector, zhaoKey, zhaoValue) {
  document.querySelectorAll(`${zhaoSelector} button`).forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_active', zhaoNode.dataset[zhaoKey] === zhaoValue);
  });
}

function zhaoBindMovieEvents() {
  document.getElementById('zhao_sort_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoButton) {
      return;
    }
    zhaoMovieState.sort = zhaoButton.dataset.sort;
    zhaoMovieState.page = 1;
    zhaoSetActiveFilter('#zhao_sort_filter', 'sort', zhaoMovieState.sort);
    zhaoLoadMovieList(true);
  });

  document.getElementById('zhao_region_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-region]');
    if (!zhaoButton) {
      return;
    }
    zhaoMovieState.region = zhaoButton.dataset.region;
    zhaoMovieState.page = 1;
    zhaoSetActiveFilter('#zhao_region_filter', 'region', zhaoMovieState.region);
    zhaoLoadMovieList(true);
  });

  document.getElementById('zhao_genre_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-genre]');
    if (!zhaoButton) {
      return;
    }
    zhaoMovieState.genre = zhaoButton.dataset.genre;
    zhaoMovieState.page = 1;
    zhaoSetActiveFilter('#zhao_genre_filter', 'genre', zhaoMovieState.genre);
    zhaoLoadMovieList(true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoInitMovieState();
  zhaoBindMovieEvents();
  zhaoSetActiveFilter('#zhao_sort_filter', 'sort', zhaoMovieState.sort);
  zhaoSetActiveFilter('#zhao_region_filter', 'region', zhaoMovieState.region);
  zhaoApi.movies.genres().then((zhaoData) => {
    zhaoRenderGenreFilter(zhaoData.list);
    zhaoSetActiveFilter('#zhao_genre_filter', 'genre', zhaoMovieState.genre);
  }).catch((zhaoError) => console.error('[zhao_movie] 分类加载失败：', zhaoError));
  zhaoLoadMovieList();
});
