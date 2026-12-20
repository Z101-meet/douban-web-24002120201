/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_home.js（豆瓣主站首页脚本）
 * 创建时间：2026-12-17  最后修改：2026-12-17
 * 大模型：Kimi-K3.1-Pro
 * 说明：渲染豆瓣主站首页的友邻广播时间流、分页与右侧豆瓣时间推荐。
 */

const zhaoHomeState = { page: 1, size: 8, pages: 1 };

function zhaoHomeActionText(zhaoItem) {
  const zhaoIsBook = zhaoItem.item_type === 'book';
  if (zhaoItem.kind === 'favorite') {
    return '收藏了';
  }
  if (zhaoItem.kind === 'review') {
    return '评价了';
  }
  if (zhaoItem.status === 'wish') {
    return zhaoIsBook ? '想读' : '想看';
  }
  if (zhaoItem.status === 'doing') {
    return zhaoIsBook ? '在读' : '在看';
  }
  return zhaoIsBook ? '读过' : '看过';
}

function zhaoHomeFeedItemHtml(zhaoItem) {
  const zhaoHref = `${zhaoItem.item_type === 'book' ? 'book-detail' : 'movie-detail'}.html?id=${zhaoItem.item_id}`;
  return `
    <article class="zhao_home_feed_item">
      <img class="zhao_home_feed_avatar" src="${zhaoEscape(zhaoItem.avatar || 'images/avatar/avatar-default.svg')}" alt="${zhaoEscape(zhaoItem.nickname)}头像" loading="lazy">
      <div class="zhao_home_feed_body">
        <p class="zhao_home_feed_line">
          <span class="zhao_home_feed_user">${zhaoEscape(zhaoItem.nickname)}</span>
          ${zhaoHomeActionText(zhaoItem)}
          <a href="${zhaoHref}">《${zhaoEscape(zhaoItem.title)}》</a>
        </p>
        ${zhaoItem.score ? `<p class="zhao_stars">${zhaoStars(zhaoItem.score)}</p>` : ''}
        ${zhaoItem.content ? `<p class="zhao_home_feed_text">${zhaoEscape(zhaoItem.content)}</p>` : ''}
        <p class="zhao_home_feed_time">${zhaoTimeAgo(zhaoItem.created_at)}</p>
      </div>
      ${zhaoItem.cover ? `<a class="zhao_home_feed_cover" href="${zhaoHref}"><img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy"></a>` : ''}
    </article>`;
}

function zhaoHomeRenderPages() {
  const zhaoHost = document.getElementById('zhao_home_pages');
  const zhaoPageCount = Math.min(9, zhaoHomeState.pages);
  const zhaoButtons = Array.from({ length: zhaoPageCount }, (zhaoValue, zhaoIndex) => zhaoIndex + 1)
    .map((zhaoPage) => `<button type="button" data-page="${zhaoPage}"${zhaoPage === zhaoHomeState.page ? ' class="is_active"' : ''}>${zhaoPage}</button>`)
    .join('');
  zhaoHost.innerHTML = `
    <button type="button" data-page="${Math.max(1, zhaoHomeState.page - 1)}"${zhaoHomeState.page === 1 ? ' disabled' : ''}>&lt; 前页</button>
    ${zhaoButtons}
    <button type="button" data-page="${Math.min(zhaoHomeState.pages, zhaoHomeState.page + 1)}"${zhaoHomeState.page === zhaoHomeState.pages ? ' disabled' : ''}>后页 &gt;</button>`;
}

async function zhaoHomeLoadFeed(zhaoPage = 1) {
  const zhaoHost = document.getElementById('zhao_home_feed_list');
  const zhaoData = await zhaoApi.feed.list({ page: zhaoPage, size: zhaoHomeState.size });
  zhaoHomeState.page = zhaoData.page;
  zhaoHomeState.pages = Math.max(1, Math.ceil(zhaoData.total / zhaoData.size));
  zhaoHost.innerHTML = zhaoData.list.length
    ? zhaoData.list.map(zhaoHomeFeedItemHtml).join('')
    : '<div class="zhao_empty">暂时没有友邻广播</div>';
  zhaoHomeRenderPages();
}

async function zhaoHomeLoadColumns() {
  const zhaoData = await zhaoApi.books.list({ page: 1, size: 2, sort: 'rating' });
  document.getElementById('zhao_home_columns').innerHTML = zhaoData.list.map((zhaoItem) => `
    <a class="zhao_home_column" href="book-detail.html?id=${zhaoItem.book_id}">
      <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      <b>${zhaoEscape(zhaoItem.title)}</b>
      <span>${zhaoEscape(zhaoItem.author)} · 读书专栏</span>
    </a>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoHomeLoadFeed().catch((zhaoError) => {
    document.getElementById('zhao_home_feed_list').innerHTML = '<div class="zhao_empty">广播加载失败，请稍后重试</div>';
    console.error('[zhao_home] 广播加载失败：', zhaoError);
  });
  zhaoHomeLoadColumns().catch((zhaoError) => {
    console.error('[zhao_home] 豆瓣时间加载失败：', zhaoError);
  });

  document.getElementById('zhao_home_pages').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('button[data-page]');
    if (zhaoButton && !zhaoButton.disabled) {
      zhaoHomeLoadFeed(Number(zhaoButton.dataset.page));
    }
  });

  document.getElementById('zhao_home_composer').addEventListener('click', () => {
    if (zhaoRequireLogin()) {
      zhaoToast('广播发布为界面演示，可进入电影或图书详情页发表短评');
    }
  });
});
