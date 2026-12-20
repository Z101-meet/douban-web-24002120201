/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_search.js（搜索结果页脚本）
 * 创建时间：2026-12-14  最后修改：2026-12-17
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页逻辑。职责：
 *       1. 读取 URL 中的关键词与类型，调用电影 / 图书搜索接口
 *       2. 电影 / 图书结果切换、分页与结果数量统计
 *       3. 搜索条件同步到地址栏，支持刷新与分享
 */

const zhaoSearchState = {
  kw: '',
  type: 'movie',
  page: 1,
  size: 12,
  movieTotal: 0,
  bookTotal: 0
};

function zhaoSyncSearchUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoSearchState.kw) {
    zhaoParams.set('kw', zhaoSearchState.kw);
  }
  if (zhaoSearchState.type !== 'movie') {
    zhaoParams.set('type', zhaoSearchState.type);
  }
  if (zhaoSearchState.page > 1) {
    zhaoParams.set('page', zhaoSearchState.page);
  }
  const zhaoQueryText = zhaoParams.toString();
  history.replaceState(null, '', `search.html${zhaoQueryText ? `?${zhaoQueryText}` : ''}`);
}

function zhaoSearchMovieHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_movie_card zhao_reveal" href="movie-detail.html?id=${zhaoItem.movie_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_movie_poster">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
        <div class="zhao_movie_hover"><span>${zhaoIcon('play')}查看详情</span></div>
      </div>
      <h3 class="zhao_movie_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_movie_rating">${Number(zhaoItem.rating).toFixed(1)}</p>
      <p class="zhao_movie_meta">${zhaoEscape(zhaoItem.year)} · ${zhaoEscape(zhaoItem.region || '')}</p>
      <p class="zhao_stars">${zhaoStars(zhaoItem.rating)}</p>
    </a>`;
}

function zhaoSearchBookHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_book_card zhao_reveal" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_book_cover">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      </div>
      <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_book_author">${zhaoEscape(zhaoItem.author || '')}</p>
      <p class="zhao_book_rating">${Number(zhaoItem.rating).toFixed(1)} ${zhaoIcon('star')}</p>
    </a>`;
}

function zhaoUpdateSearchCounts() {
  document.getElementById('zhao_movie_count').textContent = zhaoSearchState.movieTotal;
  document.getElementById('zhao_book_count').textContent = zhaoSearchState.bookTotal;
}

/** 加载当前类型的结果 */
async function zhaoLoadSearchResults(zhaoType, zhaoPage) {
  const zhaoGrid = document.getElementById('zhao_search_list');
  const zhaoResult = document.getElementById('zhao_search_result');
  if (!zhaoSearchState.kw) {
    zhaoGrid.innerHTML = '';
    zhaoResult.textContent = '请输入关键词开始搜索';
    document.getElementById('zhao_search_pagination').innerHTML = '';
    return;
  }

  zhaoGrid.innerHTML = Array.from({ length: 6 }, () => '<div class="zhao_skeleton" style="height: 236px;"></div>').join('');
  try {
    const zhaoData = zhaoType === 'movie'
      ? await zhaoApi.movies.search({ kw: zhaoSearchState.kw, page: zhaoPage, size: zhaoSearchState.size })
      : await zhaoApi.books.search({ kw: zhaoSearchState.kw, page: zhaoPage, size: zhaoSearchState.size });

    if (zhaoType === 'movie') {
      zhaoSearchState.movieTotal = zhaoData.total;
    } else {
      zhaoSearchState.bookTotal = zhaoData.total;
    }
    zhaoUpdateSearchCounts();
    zhaoSearchState.page = zhaoPage;
    zhaoResult.textContent = `“${zhaoSearchState.kw}” 共找到 ${zhaoData.total} ${zhaoType === 'movie' ? '部电影' : '本图书'}`;

    if (!zhaoData.list.length) {
      zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">没有找到相关${zhaoType === 'movie' ? '电影' : '图书'}，换个关键词试试</div>`;
    } else {
      zhaoGrid.innerHTML = zhaoData.list
        .map((zhaoItem, zhaoIndex) => (zhaoType === 'movie' ? zhaoSearchMovieHtml(zhaoItem, zhaoIndex) : zhaoSearchBookHtml(zhaoItem, zhaoIndex)))
        .join('');
      zhaoInitReveal(zhaoGrid);
    }

    zhaoRenderPagination('#zhao_search_pagination', zhaoData, (zhaoNextPage) => {
      zhaoSearchState.page = zhaoNextPage;
      zhaoSyncSearchUrl();
      zhaoLoadSearchResults(zhaoType, zhaoNextPage);
      zhaoSmoothTo('#zhao_search_tabs');
    });
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '搜索失败，请稍后重试')}</div>`;
  }
}

/** 顺带统计另一类结果数量 */
async function zhaoLoadOtherTypeCount() {
  if (!zhaoSearchState.kw) {
    return;
  }
  const zhaoOther = zhaoSearchState.type === 'movie' ? 'book' : 'movie';
  try {
    const zhaoData = zhaoOther === 'movie'
      ? await zhaoApi.movies.search({ kw: zhaoSearchState.kw, page: 1, size: 1 })
      : await zhaoApi.books.search({ kw: zhaoSearchState.kw, page: 1, size: 1 });
    if (zhaoOther === 'movie') {
      zhaoSearchState.movieTotal = zhaoData.total;
    } else {
      zhaoSearchState.bookTotal = zhaoData.total;
    }
    zhaoUpdateSearchCounts();
  } catch (zhaoError) {
    console.warn('[zhao_search] 另一类结果统计失败：', zhaoError);
  }
}

function zhaoBindSearchEvents() {
  document.getElementById('zhao_search_form').addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    const zhaoKeyword = document.getElementById('zhao_search_kw').value.trim();
    if (!zhaoKeyword) {
      zhaoToast('请输入搜索关键词', 'error');
      return;
    }
    zhaoSearchState.kw = zhaoKeyword;
    zhaoSearchState.page = 1;
    zhaoSyncSearchUrl();
    zhaoLoadSearchResults(zhaoSearchState.type, 1);
    zhaoLoadOtherTypeCount();
  });

  document.getElementById('zhao_search_tabs').addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-type]');
    if (!zhaoBtn || zhaoBtn.dataset.type === zhaoSearchState.type) {
      return;
    }
    zhaoSearchState.type = zhaoBtn.dataset.type;
    zhaoSearchState.page = 1;
    document.querySelectorAll('#zhao_search_tabs [data-type]').forEach((zhaoNode) => {
      zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn);
    });
    zhaoSyncSearchUrl();
    zhaoLoadSearchResults(zhaoSearchState.type, 1);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const zhaoParams = new URLSearchParams(window.location.search);
  zhaoSearchState.kw = (zhaoParams.get('kw') || '').trim();
  zhaoSearchState.type = zhaoParams.get('type') === 'book' ? 'book' : 'movie';
  zhaoSearchState.page = Math.max(1, Number(zhaoParams.get('page')) || 1);

  document.getElementById('zhao_search_kw').value = zhaoSearchState.kw;
  document.querySelectorAll('#zhao_search_tabs [data-type]').forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_active', zhaoNode.dataset.type === zhaoSearchState.type);
  });

  zhaoBindSearchEvents();

  if (zhaoSearchState.kw) {
    zhaoLoadSearchResults(zhaoSearchState.type, zhaoSearchState.page);
    zhaoLoadOtherTypeCount();
  } else {
    document.getElementById('zhao_search_result').textContent = '请输入关键词开始搜索';
    document.getElementById('zhao_search_list').innerHTML =
      '<div class="zhao_empty" style="grid-column: 1 / -1;">试试搜索「肖申克」「科幻」「余华」「三体」</div>';
  }
});
