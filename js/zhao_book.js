/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_book.js（图书列表页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：图书列表页。职责：读取 URL 参数、排序切换、分页加载与图书卡片渲染。
 */

const zhaoBookState = {
  page: 1,
  size: 10,
  sort: 'latest'
};

function zhaoInitBookState() {
  const zhaoParams = new URLSearchParams(window.location.search);
  const zhaoSort = zhaoParams.get('sort');
  zhaoBookState.sort = ['latest', 'rating', 'hot'].includes(zhaoSort) ? zhaoSort : 'latest';
  zhaoBookState.page = Math.max(1, Number(zhaoParams.get('page')) || 1);
}

function zhaoSyncBookUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoBookState.sort !== 'latest') {
    zhaoParams.set('sort', zhaoBookState.sort);
  }
  if (zhaoBookState.page > 1) {
    zhaoParams.set('page', zhaoBookState.page);
  }
  const zhaoQueryText = zhaoParams.toString();
  history.replaceState(null, '', `book.html${zhaoQueryText ? `?${zhaoQueryText}` : ''}`);
}

function zhaoBookItemHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_book_card zhao_reveal" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 40}ms">
      <div class="zhao_book_cover">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      </div>
      <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_book_author">${zhaoEscape(zhaoItem.author)} · ${zhaoEscape(zhaoItem.publisher)}</p>
      <p class="zhao_book_rating">${Number(zhaoItem.rating).toFixed(1)} ${zhaoIcon('star')}</p>
    </a>`;
}

async function zhaoLoadBookList(zhaoScroll = false) {
  const zhaoGrid = document.getElementById('zhao_list');
  zhaoGrid.innerHTML = Array.from({ length: zhaoBookState.size }, () => '<div class="zhao_skeleton" style="height: 236px;"></div>').join('');

  try {
    const zhaoData = await zhaoApi.books.list({
      page: zhaoBookState.page,
      size: zhaoBookState.size,
      sort: zhaoBookState.sort
    });
    document.getElementById('zhao_total').textContent = zhaoData.total;
    document.getElementById('zhao_banner_count').textContent = zhaoData.total;

    zhaoGrid.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem, zhaoIndex) => zhaoBookItemHtml(zhaoItem, zhaoIndex)).join('')
      : '<div class="zhao_empty" style="grid-column: 1 / -1;">暂时没有图书数据</div>';
    zhaoInitReveal(zhaoGrid);

    zhaoRenderPagination('#zhao_pagination', zhaoData, (zhaoPage) => {
      zhaoBookState.page = zhaoPage;
      zhaoSyncBookUrl();
      zhaoLoadBookList(true);
    });
    zhaoSyncBookUrl();
    if (zhaoScroll) {
      zhaoSmoothTo('.zhao_filter_panel');
    }
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '图书列表加载失败')}</div>`;
    console.error('[zhao_book] 列表加载失败：', zhaoError);
  }
}

function zhaoBindBookEvents() {
  document.getElementById('zhao_sort_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoBtn || zhaoBtn.classList.contains('is_active')) {
      return;
    }
    zhaoBookState.sort = zhaoBtn.dataset.sort;
    zhaoBookState.page = 1;
    document.querySelectorAll('#zhao_sort_filter .zhao_filter_item').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn));
    zhaoLoadBookList(true);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoInitBookState();
  zhaoBindBookEvents();
  document.querySelectorAll('#zhao_sort_filter .zhao_filter_item').forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_active', zhaoNode.dataset.sort === zhaoBookState.sort);
  });
  zhaoLoadBookList();
});
