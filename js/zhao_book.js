/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_book.js（豆瓣读书频道首页脚本）
 * 创建时间：2026-12-14  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：新书速递双行轮播、读书活动图卡轮播、每月热门图书榜、图书资讯、
 *       畅销图书榜、豆瓣图书250 与全部图书排序分页。
 */

const zhaoBookState = { page: 1, size: 10, pages: 1 };
const zhaoBookAllState = { page: 1, size: 10, sort: 'rating' };
const zhaoEventState = { page: 1, pages: 5 };

/* 读书活动轮播数据：与原站完全一致的 5 组 × 2 张真实活动。
   卡片结构对标原站 .book-activity：整卡背景图 + 135° 彩色渐变遮罩（每卡 mask 色不同）+ 左侧白字，
   仅个别卡片带右侧书封（对应原站 .book-activity-subject）。背景图已下载至本地 images/banner/ */
const zhaoEventSlides = [
  [
    { title: '福柯的另一面：福柯诞辰百年纪念对谈｜董树宝×姜宇辉×王晨晨', tag: '直播活动', date: '2026-11-19', bg: 'images/banner/event-bk-01.jpg', mask: '#7f6634' },
    { title: '德国作家燕妮·埃彭贝克首答豆友问', tag: '名家问答', date: '2026-10-30 - 11-03', bg: 'images/banner/event-bk-02.jpg', mask: '#686c7f' }
  ],
  [
    { title: '加拿大诗人安妮·卡森获诺贝尔文学奖', tag: '读书专题', date: '2026-10-08 - 10-12', bg: 'images/banner/event-bk-03.jpg', mask: '#7f6344' },
    { title: '人的语言没有开关：安妮·卡森最幽深的作品《夜》｜李骄阳×包慧怡×杨全强', tag: '直播活动', date: '2026-09-22', bg: 'images/banner/event-bk-04.jpg', mask: '#3f444c' }
  ],
  [
    { title: '黄昏朝里倾听｜第四届豆瓣读书诗歌节暨里尔克逝世百年纪念', tag: '读书专题', date: '2026-09-16 - 09-30', bg: 'images/banner/event-bk-05.jpg', mask: '#7f5526' },
    { title: '他山之石——语言、翻译与诗的发生｜西川×柯夏智×管力', tag: '直播活动', date: '2026-09-19', bg: 'images/banner/event-bk-06.jpg', mask: '#7f7d7a' }
  ],
  [
    { title: '诗从何处起——里尔克的诗和他的世界｜张定浩×沈冲×韩继坤', tag: '直播活动', date: '2026-09-20', bg: 'images/banner/event-bk-07.jpg', mask: '#44484c' },
    { title: '你是为这个地方而来｜《座头鲸来到香港》线上共读会', tag: '共读交流', date: '2026-09-16 - 09-23', bg: 'images/banner/event-bk-08.jpg', mask: '#000000', cover: 'images/banner/event-bk-08.jpg' }
  ],
  [
    { title: '与万物同歌｜《草叶集》线上共读会', tag: '共读交流', date: '2026-09-24 - 09-30', bg: 'images/banner/event-bk-09.jpg', mask: '#384c42', cover: 'images/banner/event-bk-09.jpg' },
    { title: '当小说家回望历史｜燕妮·埃彭贝克×童末×潘文捷', tag: '直播活动', date: '2026-09-10', bg: 'images/banner/event-bk-10.jpg', mask: '#7f6474' }
  ]
];

/* 图书资讯轮播：按原站「标题 / 来源 / 摘要 + 右侧书封」排版 */
const zhaoNewsState = { page: 1 };
const zhaoNewsSlides = [
  {
    title: '豆瓣一周新书精选 | “我们需要理解在另一边的人们”',
    source: '豆瓣读书',
    summary: 'No.1《威廉·燕卜荪传》英国批评家、诗人威廉·燕卜荪是20世纪最重要的文学批评家之一，对现代英语...',
    cover: 'images/banner/news-bk-01.jpg'
  },
  {
    title: '豆瓣一周新书精选 | 在日常里重新发现文学与生活',
    source: '豆瓣读书',
    summary: '本周精选小说、随笔与历史作品，从普通人的经验出发，记录那些值得被认真阅读的片段...',
    cover: 'images/cover/bk-02.jpg'
  },
  {
    title: '译者访谈 | 翻译是让不同的世界彼此相遇',
    source: '豆瓣读书',
    summary: '从初稿到校订，一位译者如何面对陌生语言中的节奏、语气与文化背景，谈谈文字背后的故事...',
    cover: 'images/cover/bk-18.jpg'
  },
  {
    title: '本月出版观察 | 新书、旧读与重新被发现的故事',
    source: '豆瓣读书',
    summary: '编辑部整理本月值得关注的出版动态，也推荐几本适合在这个季节慢慢读完的书...',
    cover: 'images/cover/bk-11.jpg'
  }
];

/* 每月热门图书榜的位次变化（与原站同为 10 席：– 表示持平，↑/↓ 为升降，新 为新上榜） */
const zhaoRankMoves = ['–', '↑ 10', '新', '↑ 2', '↓ 2', '↑ 1', '↑ 5', '↓ 1', '↑ 3', '↑ 5'];

/* 部分书目的「连续上榜」提示 */
const zhaoRankMonths = { '活着': 2, '三体': 1, '白夜行': 2, '挪威的森林': 4, '平凡的世界': 3 };

/* 书目标签映射（列表接口不含分类字段，按书名映射演示标签） */
const zhaoBookTagMap = {
  '红楼梦': '名著', '活着': '小说', '百年孤独': '小说', '三体': '科幻',
  '乡土中国': '社会学', '白夜行': '推理', '人类简史': '历史', '平凡的世界': '小说',
  '围城': '小说', '小王子': '童话', '月亮与六便士': '小说', '局外人': '小说',
  '沉默的大多数': '随笔', '追风筝的人': '小说', '万历十五年': '历史',
  '撒哈拉的故事': '散文', '解忧杂货店': '小说', '挪威的森林': '小说'
};

function zhaoInitBookState() {
  const zhaoParams = new URLSearchParams(window.location.search);
  const zhaoSort = zhaoParams.get('sort');
  zhaoBookAllState.sort = ['latest', 'rating', 'hot'].includes(zhaoSort) ? zhaoSort : 'rating';
  zhaoBookAllState.page = Math.max(1, Number(zhaoParams.get('page')) || 1);
}

function zhaoSyncBookUrl() {
  const zhaoParams = new URLSearchParams();
  if (zhaoBookAllState.sort !== 'rating') {
    zhaoParams.set('sort', zhaoBookAllState.sort);
  }
  if (zhaoBookAllState.page > 1) {
    zhaoParams.set('page', zhaoBookAllState.page);
  }
  const zhaoQueryText = zhaoParams.toString();
  history.replaceState(null, '', `book.html${zhaoQueryText ? `?${zhaoQueryText}` : ''}`);
}

function zhaoBookItemHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_book_card zhao_book_new_card" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 35}ms">
      <div class="zhao_book_cover">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      </div>
      <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_book_author">${zhaoEscape(zhaoItem.author)}</p>
    </a>`;
}

function zhaoBookAllItemHtml(zhaoItem, zhaoIndex) {
  return `
    <a class="zhao_book_card zhao_reveal" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 35}ms">
      <div class="zhao_book_cover">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      </div>
      <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
      <p class="zhao_book_author">${zhaoEscape(zhaoItem.author)} · ${zhaoEscape(zhaoItem.publisher)}</p>
      <p class="zhao_book_rating">${Number(zhaoItem.rating).toFixed(1)} ${zhaoIcon('star')}</p>
    </a>`;
}

function zhaoBookMoveText(zhaoMove) {
  if (zhaoMove === '新') {
    return '<i class="zhao_move is_new">新</i>';
  }
  return `<i class="zhao_move">${zhaoMove}</i>`;
}

function zhaoRenderBookDots() {
  document.getElementById('zhao_book_dots').innerHTML = Array.from({ length: zhaoBookState.pages }, (zhaoValue, zhaoIndex) => {
    const zhaoPage = zhaoIndex + 1;
    return `<button type="button" data-page="${zhaoPage}" class="${zhaoPage === zhaoBookState.page ? 'is_active' : ''}" aria-label="第 ${zhaoPage} 批新书"></button>`;
  }).join('');
  document.getElementById('zhao_book_prev').disabled = zhaoBookState.page === 1;
  document.getElementById('zhao_book_next').disabled = zhaoBookState.page === zhaoBookState.pages;
}

let zhaoNewBooksCache = [];
let zhaoNewBooksLoaded = false;

async function zhaoLoadBookList() {
  const zhaoGrid = document.getElementById('zhao_list');
  if (!zhaoNewBooksLoaded) {
    zhaoGrid.innerHTML = Array.from({ length: 10 }, () => '<div class="zhao_skeleton" style="height: 210px;"></div>').join('');
  }
  try {
    const zhaoData = await zhaoApi.books.list({ page: zhaoBookState.page, size: zhaoBookState.size, sort: 'latest' });
    zhaoBookState.pages = Math.max(1, Math.ceil(zhaoData.total / zhaoBookState.size));
    let zhaoRows = zhaoData.list;
    if (zhaoBookState.page === 1) {
      zhaoNewBooksCache = zhaoRows.slice();
    } else if (zhaoRows.length < 10 && zhaoNewBooksCache.length) {
      zhaoRows = zhaoRows.concat(zhaoNewBooksCache.slice(0, 10 - zhaoRows.length));
    }
    zhaoGrid.innerHTML = zhaoRows.length
      ? zhaoRows.map(zhaoBookItemHtml).join('')
      : '<div class="zhao_empty" style="grid-column: 1 / -1;">暂时没有图书数据</div>';
    zhaoNewBooksLoaded = true;
    zhaoRenderBookDots();
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '新书加载失败')}</div>`;
    console.error('[zhao_book] 新书加载失败：', zhaoError);
  }
}

async function zhaoLoadBookAll(zhaoScroll = false) {
  const zhaoGrid = document.getElementById('zhao_book_all_list');
  zhaoGrid.innerHTML = Array.from({ length: zhaoBookAllState.size }, () => '<div class="zhao_skeleton" style="height: 236px;"></div>').join('');
  try {
    const zhaoData = await zhaoApi.books.list(zhaoBookAllState);
    document.getElementById('zhao_total').textContent = zhaoData.total;
    zhaoGrid.innerHTML = zhaoData.list.length
      ? zhaoData.list.map(zhaoBookAllItemHtml).join('')
      : '<div class="zhao_empty" style="grid-column: 1 / -1;">暂时没有图书数据</div>';
    zhaoInitReveal(zhaoGrid);
    zhaoRenderPagination('#zhao_pagination', zhaoData, (zhaoPage) => {
      zhaoBookAllState.page = zhaoPage;
      zhaoSyncBookUrl();
      zhaoLoadBookAll(true);
    });
    zhaoSyncBookUrl();
    if (zhaoScroll) {
      zhaoSmoothTo('#zhao_book_all');
    }
  } catch (zhaoError) {
    zhaoGrid.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '图书列表加载失败')}</div>`;
    console.error('[zhao_book] 列表加载失败：', zhaoError);
  }
}

function zhaoEventCardHtml(zhaoEvent) {
  /* 对标原站 .book-activity：整卡背景图 + 每卡独立的 135° 遮罩色（--zhao-event-mask）+ 左侧白字 */
  const zhaoSubject = zhaoEvent.cover
    ? `<span class="zhao_book_event_subject"><img src="${zhaoEvent.cover}" alt="" loading="lazy"></span>`
    : '';
  return `
    <a class="zhao_book_event_card" href="city.html"
       style="background-image: url('${zhaoEvent.bg}'); --zhao-event-mask: ${zhaoEvent.mask};"
       aria-label="${zhaoEscape(zhaoEvent.title)}">
      <span class="zhao_book_event_text">
        <b>${zhaoEscape(zhaoEvent.title)}</b>
        <small><i>${zhaoEscape(zhaoEvent.tag)}</i>${zhaoEscape(zhaoEvent.date)}</small>
      </span>
      ${zhaoSubject}
    </a>`;
}

function zhaoRenderEvents() {
  document.getElementById('zhao_book_events_slide').innerHTML = zhaoEventSlides[zhaoEventState.page - 1].map(zhaoEventCardHtml).join('');
  document.getElementById('zhao_book_event_dots').innerHTML = Array.from({ length: zhaoEventSlides.length }, (zhaoValue, zhaoIndex) => {
    const zhaoPage = zhaoIndex + 1;
    return `<button type="button" data-page="${zhaoPage}" class="${zhaoPage === zhaoEventState.page ? 'is_active' : ''}" aria-label="第 ${zhaoPage} 组活动"></button>`;
  }).join('');
  document.getElementById('zhao_book_event_prev').disabled = zhaoEventState.page === 1;
  document.getElementById('zhao_book_event_next').disabled = zhaoEventState.page === zhaoEventSlides.length;
}

function zhaoBindEventCarousel() {
  document.getElementById('zhao_book_event_prev').addEventListener('click', () => {
    zhaoEventState.page = Math.max(1, zhaoEventState.page - 1);
    zhaoRenderEvents();
  });
  document.getElementById('zhao_book_event_next').addEventListener('click', () => {
    zhaoEventState.page = Math.min(zhaoEventSlides.length, zhaoEventState.page + 1);
    zhaoRenderEvents();
  });
  document.getElementById('zhao_book_event_dots').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('button[data-page]');
    if (zhaoButton) {
      zhaoEventState.page = Number(zhaoButton.dataset.page);
      zhaoRenderEvents();
    }
  });
  window.setInterval(() => {
    if (!document.hidden) {
      zhaoEventState.page = zhaoEventState.page === zhaoEventSlides.length ? 1 : zhaoEventState.page + 1;
      zhaoRenderEvents();
    }
  }, 6500);
}

function zhaoRenderBookNews() {
  const zhaoNews = zhaoNewsSlides[zhaoNewsState.page - 1];
  document.getElementById('zhao_book_news_card').innerHTML = `
    <div class="zhao_book_news_body">
      <b class="zhao_book_news_title">${zhaoEscape(zhaoNews.title)}</b>
      <p class="zhao_book_news_source">${zhaoEscape(zhaoNews.source)}</p>
      <p class="zhao_book_news_summary">${zhaoEscape(zhaoNews.summary)}</p>
    </div>
    <img src="${zhaoEscape(zhaoNews.cover)}" alt="图书资讯书封">`;
  document.getElementById('zhao_book_news_dots').innerHTML = zhaoNewsSlides.map((zhaoNewsItem, zhaoIndex) => `
    <button type="button" data-page="${zhaoIndex + 1}" class="${zhaoIndex + 1 === zhaoNewsState.page ? 'is_active' : ''}" aria-label="第 ${zhaoIndex + 1} 条资讯"></button>`).join('');
}

function zhaoBindBookNews() {
  document.getElementById('zhao_book_news_prev').addEventListener('click', () => {
    zhaoNewsState.page = zhaoNewsState.page === 1 ? zhaoNewsSlides.length : zhaoNewsState.page - 1;
    zhaoRenderBookNews();
  });
  document.getElementById('zhao_book_news_next').addEventListener('click', () => {
    zhaoNewsState.page = zhaoNewsState.page === zhaoNewsSlides.length ? 1 : zhaoNewsState.page + 1;
    zhaoRenderBookNews();
  });
  document.getElementById('zhao_book_news_dots').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('button[data-page]');
    if (zhaoButton) {
      zhaoNewsState.page = Number(zhaoButton.dataset.page);
      zhaoRenderBookNews();
    }
  });
}

async function zhaoLoadBookRank() {
  const zhaoHost = document.getElementById('zhao_book_rank_list');
  zhaoHost.innerHTML = Array.from({ length: 10 }, () => '<div class="zhao_skeleton" style="height: 118px;"></div>').join('');
  try {
    const zhaoData = await zhaoApi.books.list({ page: 1, size: 10, sort: 'hot' });
    zhaoHost.innerHTML = zhaoData.list.map((zhaoItem, zhaoIndex) => {
      const zhaoMove = zhaoRankMoves[zhaoIndex] || '';
      const zhaoTag = zhaoBookTagMap[zhaoItem.title] || '文学';
      const zhaoMonths = zhaoRankMonths[zhaoItem.title];
      return `
        <div class="zhao_book_rank_item">
          <div class="zhao_book_rank_no" data-no="${zhaoIndex + 1}">${zhaoBookMoveText(zhaoMove)}</div>
          <a class="zhao_book_rank_cover" href="book-detail.html?id=${zhaoItem.book_id}">
            <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
          </a>
          <div class="zhao_book_rank_info">
            <a class="zhao_book_rank_title" href="book-detail.html?id=${zhaoItem.book_id}">${zhaoEscape(zhaoItem.title)}</a>
            <p class="zhao_book_rank_stars">${zhaoStars(zhaoItem.rating)} <b>${Number(zhaoItem.rating).toFixed(1)}</b></p>
            <p class="zhao_book_rank_author">作者: ${zhaoEscape(zhaoItem.author)}</p>
            <p class="zhao_book_rank_tags"><span>${zhaoEscape(zhaoTag)}</span>${zhaoMonths ? `<span>连续上榜${zhaoMonths}个月</span>` : ''}</p>
          </div>
        </div>`;
    }).join('');
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '榜单加载失败')}</div>`;
    console.error('[zhao_book] 榜单加载失败：', zhaoError);
  }
}

async function zhaoLoadBookBest() {
  const zhaoHost = document.getElementById('zhao_book_best_list');
  try {
    const zhaoData = await zhaoApi.books.list({ page: 1, size: 10, sort: 'hot' });
    zhaoHost.innerHTML = zhaoData.list.map((zhaoItem, zhaoIndex) => `
      <li>
        <span class="zhao_best_no">${zhaoIndex + 1}</span>
        <div class="zhao_best_info">
          <a href="book-detail.html?id=${zhaoItem.book_id}">${zhaoEscape(zhaoItem.title)}</a>
          <small>${zhaoEscape(zhaoItem.author)}</small>
        </div>
        <span class="zhao_best_rating">${zhaoStars(zhaoItem.rating)} <b>${Number(zhaoItem.rating).toFixed(1)}</b></span>
        <a class="zhao_best_buy" href="book-detail.html?id=${zhaoItem.book_id}">去购买</a>
      </li>`).join('');
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<li class="zhao_empty">${zhaoEscape(zhaoError.message || '畅销榜加载失败')}</li>`;
    console.error('[zhao_book] 畅销榜加载失败：', zhaoError);
  }
}

async function zhaoLoadBookTop() {
  const zhaoHost = document.getElementById('zhao_book_top_grid');
  try {
    const zhaoData = await zhaoApi.books.list({ page: 1, size: 6, sort: 'rating' });
    zhaoHost.innerHTML = zhaoData.list.map((zhaoItem) => `
      <a class="zhao_book_top_card" href="book-detail.html?id=${zhaoItem.book_id}">
        <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
        <b>${zhaoEscape(zhaoItem.title)}</b>
      </a>`).join('');
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<div class="zhao_empty" style="grid-column: 1 / -1;">${zhaoEscape(zhaoError.message || '250 榜单加载失败')}</div>`;
    console.error('[zhao_book] 250 榜单加载失败：', zhaoError);
  }
}

function zhaoBindBookEvents() {
  document.getElementById('zhao_book_prev').addEventListener('click', () => {
    zhaoBookState.page = Math.max(1, zhaoBookState.page - 1);
    zhaoLoadBookList();
  });
  document.getElementById('zhao_book_next').addEventListener('click', () => {
    zhaoBookState.page = Math.min(zhaoBookState.pages, zhaoBookState.page + 1);
    zhaoLoadBookList();
  });
  document.getElementById('zhao_book_dots').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('button[data-page]');
    if (zhaoButton) {
      zhaoBookState.page = Number(zhaoButton.dataset.page);
      zhaoLoadBookList();
    }
  });
  document.getElementById('zhao_sort_filter').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoButton || zhaoButton.classList.contains('is_active')) {
      return;
    }
    zhaoBookAllState.sort = zhaoButton.dataset.sort;
    zhaoBookAllState.page = 1;
    document.querySelectorAll('#zhao_sort_filter [data-sort]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoButton));
    zhaoLoadBookAll();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoInitBookState();
  zhaoBindBookEvents();
  zhaoBindEventCarousel();
  zhaoRenderEvents();
  zhaoBindBookNews();
  zhaoRenderBookNews();
  document.querySelectorAll('#zhao_sort_filter [data-sort]').forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_active', zhaoNode.dataset.sort === zhaoBookAllState.sort);
  });
  zhaoLoadBookList();
  zhaoLoadBookAll();
  zhaoLoadBookRank();
  zhaoLoadBookBest();
  zhaoLoadBookTop();
  window.setInterval(() => {
    if (zhaoBookState.pages > 1 && !document.hidden) {
      zhaoBookState.page = zhaoBookState.page === zhaoBookState.pages ? 1 : zhaoBookState.page + 1;
      zhaoLoadBookList();
    }
  }, 6500);
});
