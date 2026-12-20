/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_detail.js（电影 / 图书详情页共用脚本）
 * 创建时间：2026-12-14  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：详情页通用逻辑，通过 body[data-type] 区分电影与图书。职责：
 *       1. 读取 URL 中的 id，调用详情接口渲染海报、评分、主创信息与简介
 *       2. 评分分布直方图（5→1 星人数与占比）
 *       3. 想看 / 在看 / 看过 标记（图书为想读 / 在读 / 读过）
 *       4. 收藏状态查询与收藏 / 取消收藏（未登录跳转登录页）
 *       5. 短评分页列表（含有用数与发表时间）、标记有用、写短评表单
 *       6. 相关推荐渲染
 */

const zhaoDetailState = {
  type: document.body.dataset.type === 'book' ? 'book' : 'movie',
  id: Number(zhaoQuery('id')) || 0,
  detail: null,
  favorited: false,
  mark: '',
  reviewPage: 1,
  reviewSize: 5,
  score: 5
};

/** 标记文案：电影与图书用词不同（与豆瓣一致） */
const ZHAO_MARK_LABELS = {
  movie: { wish: '想看', doing: '在看', done: '看过' },
  book: { wish: '想读', doing: '在读', done: '读过' }
};

/** 评分档位说明（评分分布行的悬浮提示） */
const ZHAO_SCORE_LABELS = { 5: '力荐', 4: '推荐', 3: '还行', 2: '较差', 1: '很差' };

/** 五角星（5 分制，用于短评得分） */
function zhaoScoreStars(zhaoScore) {
  let zhaoHtml = '';
  for (let zhaoIndex = 1; zhaoIndex <= 5; zhaoIndex += 1) {
    zhaoHtml += `<span${zhaoIndex <= zhaoScore ? '' : ' class="is_off"'}>★</span>`;
  }
  return zhaoHtml;
}

/** 元信息行 */
function zhaoMetaRow(zhaoLabel, zhaoValue) {
  if (!zhaoValue) {
    return '';
  }
  return `<div class="zhao_detail_meta_row"><span class="zhao_detail_meta_label">${zhaoLabel}</span><span class="zhao_detail_meta_value">${zhaoEscape(zhaoValue)}</span></div>`;
}

/** 渲染详情主体 */
function zhaoRenderDetail(zhaoData) {
  const zhaoCard = document.getElementById('zhao_detail');
  const zhaoIsBook = zhaoDetailState.type === 'book';
  const zhaoRating = Number(zhaoData.rating).toFixed(1);
  const zhaoMeta = zhaoIsBook
    ? [
        zhaoMetaRow('作者', zhaoData.author),
        zhaoMetaRow('出版社', zhaoData.publisher),
        zhaoMetaRow('出版日期', zhaoData.publish_date),
        zhaoMetaRow('ISBN', zhaoData.isbn),
        zhaoMetaRow('定价', zhaoData.price ? `¥ ${Number(zhaoData.price).toFixed(2)}` : '')
      ].join('')
    : [
        zhaoMetaRow('导演', zhaoData.director),
        zhaoMetaRow('主演', zhaoData.actors),
        zhaoMetaRow('类型', zhaoData.genres),
        zhaoMetaRow('地区', zhaoData.region),
        zhaoMetaRow('上映年份', zhaoData.year),
        zhaoMetaRow('片长', zhaoData.duration ? `${zhaoData.duration} 分钟` : '')
      ].join('');

  if (!zhaoIsBook) {
    zhaoCard.innerHTML = `
      <div class="zhao_detail_heading">
        <h1 class="zhao_detail_title">${zhaoEscape(zhaoData.title)}</h1>
        <p class="zhao_detail_original">${zhaoEscape(zhaoData.original_title || '')}</p>
      </div>
      <div class="zhao_detail_main">
        <div class="zhao_detail_poster">
          <img src="${zhaoEscape(zhaoData.cover)}" alt="${zhaoEscape(zhaoData.title)}海报">
        </div>
        <div class="zhao_detail_info">
          <div class="zhao_detail_meta">${zhaoMeta}</div>
          <div class="zhao_detail_actions">
            <div class="zhao_mark_group" id="zhao_mark_group">
              ${['wish', 'doing', 'done'].map((zhaoKey) => `<button class="zhao_mark_btn" type="button" data-mark="${zhaoKey}">${ZHAO_MARK_LABELS.movie[zhaoKey]}</button>`).join('')}
            </div>
            <button class="zhao_btn" type="button" id="zhao_fav_btn">${zhaoIcon('heart')}加入收藏</button>
            <button class="zhao_btn is_plain" type="button" id="zhao_detail_write">${zhaoIcon('edit')}写短评</button>
          </div>
        </div>
        <aside class="zhao_detail_rating_side">
          <div class="zhao_detail_rating">
            <span class="zhao_rating_score">${zhaoRating}<small>/10</small></span>
            <div>
              <div class="zhao_rating_stars">${zhaoStars(zhaoData.rating)}</div>
              <div class="zhao_rating_info">${zhaoFormatCount(zhaoData.rating_count)} 人评价 · <span id="zhao_review_total">${zhaoData.review_count}</span> 条短评 · <span id="zhao_fav_count">${zhaoData.favorite_count}</span> 人收藏</div>
            </div>
          </div>
          <div class="zhao_rating_dist" id="zhao_rating_dist">
            <div class="zhao_rating_dist_head"><span>评分分布</span><small>统计中…</small></div>
          </div>
        </aside>
      </div>
      <p class="zhao_detail_summary"><strong>剧情简介</strong>${zhaoEscape(zhaoData.summary)}</p>`;
  } else {
    zhaoCard.innerHTML = `
    <div class="zhao_detail_poster is_book">
      <img src="${zhaoEscape(zhaoData.cover)}" alt="${zhaoEscape(zhaoData.title)}${zhaoIsBook ? '封面' : '海报'}">
    </div>
    <div class="zhao_detail_info">
      <h1 class="zhao_detail_title">${zhaoEscape(zhaoData.title)}</h1>
      <p class="zhao_detail_original">${zhaoEscape(zhaoIsBook ? `${zhaoData.author} 著` : zhaoData.original_title || '')}</p>
      <div class="zhao_detail_rating">
        <span class="zhao_rating_score">${zhaoRating}<small>/10</small></span>
        <div>
          <div class="zhao_rating_stars">${zhaoStars(zhaoData.rating)}</div>
          <div class="zhao_rating_info">${zhaoFormatCount(zhaoData.rating_count)} 人评价 · <span id="zhao_review_total">${zhaoData.review_count}</span> 条短评 · <span id="zhao_fav_count">${zhaoData.favorite_count}</span> 人收藏</div>
        </div>
      </div>
      <div class="zhao_rating_dist" id="zhao_rating_dist">
        <div class="zhao_rating_dist_head"><span>评分分布</span><small>统计中…</small></div>
      </div>
      <div class="zhao_detail_meta">${zhaoMeta}</div>
      <p class="zhao_detail_summary"><strong>${zhaoIsBook ? '内容简介' : '剧情简介'}：</strong>${zhaoEscape(zhaoData.summary)}</p>
      <div class="zhao_detail_actions">
        <div class="zhao_mark_group" id="zhao_mark_group">
          ${['wish', 'doing', 'done'].map((zhaoKey) => `<button class="zhao_mark_btn" type="button" data-mark="${zhaoKey}">${ZHAO_MARK_LABELS[zhaoIsBook ? 'book' : 'movie'][zhaoKey]}</button>`).join('')}
        </div>
        <button class="zhao_btn" type="button" id="zhao_fav_btn">${zhaoIcon('heart')}加入收藏</button>
        <button class="zhao_btn is_plain" type="button" id="zhao_detail_write">${zhaoIcon('edit')}写短评</button>
      </div>
    </div>`;
  }

  document.getElementById('zhao_detail_write').addEventListener('click', zhaoOpenReviewForm);
  zhaoUpdateCrumb(zhaoData.title);
  document.title = `${zhaoData.title} - ${zhaoIsBook ? '图书' : '电影'} | 豆瓣 · 赵国庆 24002120201`;

  zhaoDetailState.detail = zhaoData;
  zhaoInitFavorite();
  zhaoLoadRatingStats();
  zhaoInitMark();
  zhaoRenderStills();
}

/** 更新面包屑导航 */
function zhaoUpdateCrumb(zhaoTitle) {
  const zhaoIsBook = zhaoDetailState.type === 'book';
  document.getElementById('zhao_crumb').innerHTML = `
    <a href="index.html">首页</a><span>/</span>
    <a href="${zhaoIsBook ? 'book.html' : 'movie.html'}">${zhaoIsBook ? '图书' : '电影'}</a><span>/</span>
    <span class="is_current">${zhaoEscape(zhaoTitle)}</span>`;
}

/** 详情加载失败 */
function zhaoRenderDetailError(zhaoMessage) {
  const zhaoIsBook = zhaoDetailState.type === 'book';
  document.getElementById('zhao_detail').innerHTML = `
    <div class="zhao_detail_error">
      <p>${zhaoEscape(zhaoMessage)}</p>
      <p style="margin-top: 14px;"><a class="zhao_btn is_small is_plain" href="${zhaoIsBook ? 'book.html' : 'movie.html'}">返回${zhaoIsBook ? '图书' : '电影'}列表</a></p>
    </div>`;
  document.getElementById('zhao_review_list').innerHTML = '<div class="zhao_empty">暂无短评数据</div>';
  document.getElementById('zhao_review_write').disabled = true;
  document.getElementById('zhao_related').innerHTML = '';
}

/* ============================================================
   收藏
   ============================================================ */
function zhaoSetFavorite(zhaoFavorited) {
  zhaoDetailState.favorited = zhaoFavorited;
  const zhaoBtn = document.getElementById('zhao_fav_btn');
  if (!zhaoBtn) {
    return;
  }
  zhaoBtn.classList.toggle('is_faved', zhaoFavorited);
  zhaoBtn.innerHTML = `${zhaoIcon('heart')}${zhaoFavorited ? '已收藏' : '加入收藏'}`;
}

async function zhaoInitFavorite() {
  const zhaoBtn = document.getElementById('zhao_fav_btn');
  if (!zhaoBtn) {
    return;
  }
  try {
    const zhaoResult = await zhaoApi.favorite.check(zhaoDetailState.id, zhaoDetailState.type);
    zhaoSetFavorite(zhaoResult.favorited);
  } catch (zhaoError) {
    console.warn('[zhao_detail] 收藏状态查询失败：', zhaoError);
  }

  zhaoBtn.addEventListener('click', async () => {
    if (!zhaoRequireLogin()) {
      return;
    }
    zhaoBtn.disabled = true;
    try {
      const zhaoResult = await zhaoApi.favorite.toggle(zhaoDetailState.id, zhaoDetailState.type);
      zhaoSetFavorite(zhaoResult.favorited);
      if (zhaoDetailState.detail) {
        zhaoDetailState.detail.favorite_count = Math.max(0, zhaoDetailState.detail.favorite_count + (zhaoResult.favorited ? 1 : -1));
        const zhaoFavCount = document.getElementById('zhao_fav_count');
        if (zhaoFavCount) {
          zhaoFavCount.textContent = zhaoDetailState.detail.favorite_count;
        }
      }
      zhaoToast(zhaoResult.favorited ? '已加入我的收藏' : '已取消收藏');
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '操作失败，请稍后重试', 'error');
    } finally {
      zhaoBtn.disabled = false;
    }
  });
}

/* ============================================================
   评分分布直方图
   ============================================================ */
async function zhaoLoadRatingStats() {
  const zhaoHost = document.getElementById('zhao_rating_dist');
  if (!zhaoHost) {
    return;
  }
  try {
    const zhaoData = await zhaoApi.reviews.stats({ type: zhaoDetailState.type, id: zhaoDetailState.id });
    if (!zhaoData.total) {
      zhaoHost.innerHTML = '<div class="zhao_rating_dist_head"><span>评分分布</span><small>暂无评分</small></div>';
      return;
    }
    zhaoHost.innerHTML = `
      <div class="zhao_rating_dist_head">
        <span>评分分布</span>
        <small>共 ${zhaoData.total} 人评分 · 平均 ${zhaoData.avg_score} 星</small>
      </div>
      <ul class="zhao_dist_list">
        ${zhaoData.dist.map((zhaoItem) => `
          <li class="zhao_dist_row" title="${zhaoItem.score} 星 ${ZHAO_SCORE_LABELS[zhaoItem.score]}">
            <span class="zhao_dist_star">${zhaoItem.score} 星</span>
            <span class="zhao_dist_bar"><i style="width: ${zhaoItem.percent}%"></i></span>
            <span class="zhao_dist_percent">${zhaoItem.percent}%</span>
            <span class="zhao_dist_count">${zhaoItem.count} 人</span>
          </li>`).join('')}
      </ul>`;
  } catch (zhaoError) {
    zhaoHost.innerHTML = '<div class="zhao_rating_dist_head"><span>评分分布</span><small>暂无评分</small></div>';
    console.warn('[zhao_detail] 评分分布加载失败：', zhaoError);
  }
}

/* ============================================================
   想看 / 在看 / 看过 标记
   ============================================================ */
function zhaoSetMark(zhaoStatus) {
  zhaoDetailState.mark = zhaoStatus || '';
  document.querySelectorAll('#zhao_mark_group [data-mark]').forEach((zhaoBtn) => {
    zhaoBtn.classList.toggle('is_on', zhaoBtn.dataset.mark === zhaoDetailState.mark);
  });
}

async function zhaoInitMark() {
  const zhaoGroup = document.getElementById('zhao_mark_group');
  if (!zhaoGroup) {
    return;
  }
  const zhaoLabels = ZHAO_MARK_LABELS[zhaoDetailState.type];

  zhaoGroup.addEventListener('click', async (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-mark]');
    if (!zhaoBtn || !zhaoRequireLogin()) {
      return;
    }
    const zhaoStatus = zhaoBtn.dataset.mark;
    const zhaoButtons = zhaoGroup.querySelectorAll('[data-mark]');
    zhaoButtons.forEach((zhaoItem) => { zhaoItem.disabled = true; });
    try {
      const zhaoResult = await zhaoApi.mark.set(zhaoDetailState.id, zhaoDetailState.type, zhaoStatus);
      zhaoSetMark(zhaoResult.status);
      zhaoToast(zhaoResult.status ? `已标记为「${zhaoLabels[zhaoStatus]}」` : '已取消标记');
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '操作失败，请稍后重试', 'error');
    } finally {
      zhaoButtons.forEach((zhaoItem) => { zhaoItem.disabled = false; });
    }
  });

  try {
    const zhaoResult = await zhaoApi.mark.status(zhaoDetailState.id, zhaoDetailState.type);
    zhaoSetMark(zhaoResult.status || '');
  } catch (zhaoError) {
    console.warn('[zhao_detail] 标记状态查询失败：', zhaoError);
  }
}

/* ============================================================
   短评列表
   ============================================================ */
function zhaoReviewItemHtml(zhaoItem) {
  const zhaoUseful = Number(zhaoItem.useful_count) || 0;
  return `
    <article class="zhao_review">
      <img class="zhao_review_avatar" src="${zhaoEscape(zhaoItem.avatar || 'images/avatar/avatar-default.svg')}" alt="${zhaoEscape(zhaoItem.nickname)}头像">
      <div class="zhao_review_body">
        <div class="zhao_review_top">
          <span class="zhao_review_name">${zhaoEscape(zhaoItem.nickname)}</span>
          <span class="zhao_review_stars">${zhaoScoreStars(Number(zhaoItem.score))}</span>
          <span class="zhao_review_time">${zhaoFormatDate(zhaoItem.created_at)}</span>
        </div>
        <p class="zhao_review_content">${zhaoEscape(zhaoItem.content)}</p>
        <div class="zhao_review_foot">
          <button class="zhao_review_useful${zhaoItem.useful_by_me ? ' is_on' : ''}" type="button" data-review="${zhaoItem.review_id}"${zhaoItem.useful_by_me ? ' disabled' : ''}>
            ${zhaoItem.useful_by_me ? '已觉得有用' : '有用'} <b>${zhaoUseful}</b>
          </button>
        </div>
      </div>
    </article>`;
}

/** 标记「有用」：点击后数字自增并置灰（同一用户只计一次） */
async function zhaoHandleUseful(zhaoBtn) {
  if (zhaoBtn.disabled || !zhaoRequireLogin()) {
    return;
  }
  zhaoBtn.disabled = true;
  try {
    const zhaoResult = await zhaoApi.reviews.useful(Number(zhaoBtn.dataset.review));
    zhaoBtn.classList.add('is_on');
    zhaoBtn.innerHTML = `已觉得有用 <b>${Number(zhaoResult.useful_count) || 0}</b>`;
    zhaoToast('感谢反馈，已标记为有用');
  } catch (zhaoError) {
    zhaoBtn.disabled = false;
    zhaoToast(zhaoError.message || '操作失败，请稍后重试', 'error');
  }
}

function zhaoBindReviewList() {
  const zhaoHost = document.getElementById('zhao_review_list');
  if (!zhaoHost) {
    return;
  }
  zhaoHost.addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('.zhao_review_useful');
    if (zhaoBtn) {
      zhaoHandleUseful(zhaoBtn);
    }
  });
}

async function zhaoLoadReviews(zhaoPage) {
  const zhaoHost = document.getElementById('zhao_review_list');
  const zhaoCount = document.getElementById('zhao_review_count');
  try {
    const zhaoData = await zhaoApi.reviews.list({
      type: zhaoDetailState.type,
      id: zhaoDetailState.id,
      page: zhaoPage,
      size: zhaoDetailState.reviewSize
    });
    zhaoDetailState.reviewPage = zhaoPage;
    zhaoCount.textContent = `共 ${zhaoData.total} 条短评${zhaoData.avg_score ? ` · 平均 ${zhaoData.avg_score} 星` : ''}`;
    const zhaoTotal = document.getElementById('zhao_review_total');
    if (zhaoTotal) {
      zhaoTotal.textContent = zhaoData.total;
    }
    zhaoHost.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem) => zhaoReviewItemHtml(zhaoItem)).join('')
      : '<div class="zhao_empty">还没有短评，欢迎写下第一条</div>';
    zhaoRenderPagination('#zhao_review_pagination', zhaoData, (zhaoNextPage) => {
      zhaoLoadReviews(zhaoNextPage);
      zhaoSmoothTo('#zhao_review_list');
    });
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<div class="zhao_empty">${zhaoEscape(zhaoError.message || '短评加载失败')}</div>`;
    console.error('[zhao_detail] 短评加载失败：', zhaoError);
  }
}

/* ============================================================
   写短评
   ============================================================ */
function zhaoUpdateScorePicker() {
  document.querySelectorAll('#zhao_score_picker [data-score]').forEach((zhaoNode) => {
    zhaoNode.classList.toggle('is_on', Number(zhaoNode.dataset.score) <= zhaoDetailState.score);
  });
  document.getElementById('zhao_score_text').textContent = `${zhaoDetailState.score} 星`;
}

function zhaoResetScore() {
  zhaoDetailState.score = 5;
  zhaoUpdateScorePicker();
}

function zhaoOpenReviewForm() {
  if (!zhaoRequireLogin()) {
    return;
  }
  const zhaoForm = document.getElementById('zhao_review_form');
  zhaoForm.hidden = false;
  document.getElementById('zhao_review_content').focus();
  zhaoSmoothTo('#zhao_review_form');
}

function zhaoBindReviewForm() {
  document.getElementById('zhao_review_write').addEventListener('click', zhaoOpenReviewForm);
  document.getElementById('zhao_review_cancel').addEventListener('click', () => {
    document.getElementById('zhao_review_form').hidden = true;
  });

  document.getElementById('zhao_score_picker').addEventListener('click', (zhaoEvent) => {
    const zhaoStar = zhaoEvent.target.closest('[data-score]');
    if (!zhaoStar) {
      return;
    }
    zhaoDetailState.score = Number(zhaoStar.dataset.score);
    zhaoUpdateScorePicker();
  });

  document.getElementById('zhao_review_form').addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault();
    if (!zhaoRequireLogin()) {
      return;
    }
    const zhaoContent = document.getElementById('zhao_review_content');
    const zhaoText = zhaoContent.value.trim();
    if (zhaoText.length < 5) {
      zhaoToast('短评内容至少 5 个字', 'error');
      return;
    }
    const zhaoSubmit = document.getElementById('zhao_review_submit');
    zhaoSubmit.disabled = true;
    try {
      await zhaoApi.reviews.add({
        id: zhaoDetailState.id,
        type: zhaoDetailState.type,
        score: zhaoDetailState.score,
        content: zhaoText
      });
      zhaoToast('短评发表成功');
      zhaoContent.value = '';
      zhaoResetScore();
      document.getElementById('zhao_review_form').hidden = true;
      zhaoLoadReviews(1);
      zhaoLoadRatingStats();
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '发表失败，请稍后重试', 'error');
    } finally {
      zhaoSubmit.disabled = false;
    }
  });

  zhaoResetScore();
}

/* ============================================================
   剧照与预告片（仅电影详情页，图书页无此区域）
   ============================================================ */
const ZHAO_STILL_COUNT = 6;
const zhaoStillState = { list: [], index: 0 };
let zhaoModalBound = false;

/** 剧照文件路径：images/still/mv-序号-第几张.jpg（豆瓣真实剧照，缺失时回退同序号 SVG） */
function zhaoStillSrc(zhaoIndex) {
  return `images/still/mv-${String(zhaoDetailState.id).padStart(2, '0')}-${zhaoIndex}.jpg`;
}

function zhaoRenderStills() {
  const zhaoPanel = document.getElementById('zhao_still_panel');
  const zhaoGrid = document.getElementById('zhao_still_grid');
  if (!zhaoPanel || !zhaoGrid) {
    return;
  }
  const zhaoTitle = zhaoDetailState.detail ? zhaoDetailState.detail.title : '';
  zhaoStillState.list = Array.from({ length: ZHAO_STILL_COUNT }, (zhaoUnused, zhaoIdx) => ({
    index: zhaoIdx + 1,
    src: zhaoStillSrc(zhaoIdx + 1)
  }));

  zhaoGrid.innerHTML = zhaoStillState.list
    .map((zhaoItem) => `
      <button class="zhao_still_item" type="button" data-still="${zhaoItem.index}" aria-label="查看《${zhaoEscape(zhaoTitle)}》第 ${zhaoItem.index} 张剧照">
        <img src="${zhaoItem.src}" alt="${zhaoEscape(zhaoTitle)}剧照 ${zhaoItem.index}" loading="lazy">
        <span class="zhao_still_tag">${zhaoItem.index}</span>
        <span class="zhao_still_tip">${zhaoEscape(zhaoTitle)} · 剧照 ${zhaoItem.index}</span>
      </button>`)
    .join('');

  // 新增的电影没有对应剧照素材时，自动移除空位；全部加载失败则隐藏整块
  zhaoGrid.querySelectorAll('.zhao_still_item img').forEach((zhaoImg) => {
    zhaoImg.addEventListener('error', () => {
      // 真实剧照缺失时先回退到同序号 SVG 占位图，仍失败才移除该空位
      if (!zhaoImg.dataset.zhaoFallback) {
        zhaoImg.dataset.zhaoFallback = 'true';
        zhaoImg.src = zhaoImg.src.replace(/\.jpg$/, '.svg');
        return;
      }
      const zhaoBtn = zhaoImg.closest('.zhao_still_item');
      if (zhaoBtn) {
        zhaoBtn.remove();
      }
      if (!zhaoGrid.querySelector('.zhao_still_item')) {
        zhaoPanel.hidden = true;
      }
    });
  });

  zhaoGrid.addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-still]');
    if (zhaoBtn) {
      zhaoOpenLightbox(Number(zhaoBtn.dataset.still));
    }
  });

  const zhaoTrailerBtn = document.getElementById('zhao_trailer_btn');
  if (zhaoTrailerBtn) {
    zhaoTrailerBtn.addEventListener('click', zhaoOpenTrailer);
  }
}

/** 灯箱 / 预告片弹窗：整个详情页只创建一次，内部切换两种模式 */
function zhaoEnsureModal() {
  let zhaoBox = document.getElementById('zhao_lightbox');
  if (zhaoBox) {
    return zhaoBox;
  }
  zhaoBox = document.createElement('div');
  zhaoBox.id = 'zhao_lightbox';
  zhaoBox.className = 'zhao_lightbox';
  zhaoBox.hidden = true;
  zhaoBox.innerHTML = `
    <button class="zhao_lb_close" type="button" id="zhao_lb_close" aria-label="关闭">×</button>
    <button class="zhao_lb_nav is_prev" type="button" id="zhao_lb_prev" aria-label="上一张">‹</button>
    <figure class="zhao_lb_figure" id="zhao_lb_figure">
      <img class="zhao_lb_img" id="zhao_lb_img" src="" alt="">
      <figcaption class="zhao_lb_caption" id="zhao_lb_caption"></figcaption>
    </figure>
    <button class="zhao_lb_nav is_next" type="button" id="zhao_lb_next" aria-label="下一张">›</button>
    <div class="zhao_trailer_box" id="zhao_trailer_box" hidden>
      <div class="zhao_trailer_frame">
        <span class="zhao_trailer_play">${zhaoIcon('play')}</span>
        <span class="zhao_trailer_tag">预告片占位</span>
      </div>
      <p class="zhao_trailer_text" id="zhao_trailer_text"></p>
    </div>`;
  document.body.appendChild(zhaoBox);

  if (!zhaoModalBound) {
    zhaoModalBound = true;
    document.getElementById('zhao_lb_close').addEventListener('click', () => zhaoShowLightbox(false));
    document.getElementById('zhao_lb_prev').addEventListener('click', () => zhaoStepLightbox(-1));
    document.getElementById('zhao_lb_next').addEventListener('click', () => zhaoStepLightbox(1));
    zhaoBox.addEventListener('click', (zhaoEvent) => {
      if (zhaoEvent.target === zhaoBox) {
        zhaoShowLightbox(false);
      }
    });
    document.addEventListener('keydown', (zhaoEvent) => {
      if (zhaoBox.hidden) {
        return;
      }
      if (zhaoEvent.key === 'Escape') {
        zhaoShowLightbox(false);
        return;
      }
      if (zhaoBox.classList.contains('is_trailer')) {
        return;
      }
      if (zhaoEvent.key === 'ArrowLeft') {
        zhaoStepLightbox(-1);
      }
      if (zhaoEvent.key === 'ArrowRight') {
        zhaoStepLightbox(1);
      }
    });
  }
  return zhaoBox;
}

function zhaoShowLightbox(zhaoShow) {
  const zhaoBox = zhaoEnsureModal();
  zhaoBox.hidden = !zhaoShow;
  document.body.classList.toggle('zhao_no_scroll', zhaoShow);
}

function zhaoOpenLightbox(zhaoIndex) {
  const zhaoBox = zhaoEnsureModal();
  const zhaoCount = zhaoStillState.list.length || ZHAO_STILL_COUNT;
  zhaoBox.classList.remove('is_trailer');
  document.getElementById('zhao_lb_figure').hidden = false;
  document.getElementById('zhao_trailer_box').hidden = true;

  zhaoStillState.index = Math.min(Math.max(zhaoIndex, 1), zhaoCount);
  const zhaoTitle = zhaoDetailState.detail ? zhaoDetailState.detail.title : '';
  const zhaoImg = document.getElementById('zhao_lb_img');
  zhaoImg.src = zhaoStillSrc(zhaoStillState.index);
  zhaoImg.alt = `${zhaoTitle}剧照 ${zhaoStillState.index}`;
  document.getElementById('zhao_lb_caption').textContent = `${zhaoTitle} · 剧照 ${zhaoStillState.index} / ${zhaoCount}`;
  zhaoShowLightbox(true);
}

/** 上一张 / 下一张，循环切换 */
function zhaoStepLightbox(zhaoStep) {
  const zhaoCount = zhaoStillState.list.length || ZHAO_STILL_COUNT;
  const zhaoNext = ((zhaoStillState.index - 1 + zhaoStep + zhaoCount) % zhaoCount) + 1;
  zhaoOpenLightbox(zhaoNext);
}

/** 预告片占位弹窗：项目未附带视频素材，这里只演示入口与版式 */
function zhaoOpenTrailer() {
  const zhaoBox = zhaoEnsureModal();
  zhaoBox.classList.add('is_trailer');
  document.getElementById('zhao_lb_figure').hidden = true;
  document.getElementById('zhao_trailer_box').hidden = false;
  const zhaoDetail = zhaoDetailState.detail;
  document.getElementById('zhao_trailer_text').textContent =
    `${zhaoDetail ? `《${zhaoDetail.title}》` : ''}预告片占位：本项目的图片与图标全部为本地 SVG 素材，未附带官方视频文件，此处用于演示豆瓣详情页「预告片」入口的交互与版式。`;
  zhaoShowLightbox(true);
}

/* ============================================================
   相关推荐
   ============================================================ */
function zhaoRenderRelated(zhaoList) {
  const zhaoHost = document.getElementById('zhao_related');
  const zhaoIsBook = zhaoDetailState.type === 'book';
  if (!zhaoList || !zhaoList.length) {
    zhaoHost.innerHTML = '<div class="zhao_empty" style="grid-column: 1 / -1;">暂无相关推荐</div>';
    return;
  }
  zhaoHost.innerHTML = zhaoList
    .map((zhaoItem, zhaoIndex) => {
      if (zhaoIsBook) {
        return `
          <a class="zhao_book_card zhao_reveal" href="book-detail.html?id=${zhaoItem.book_id}" style="transition-delay: ${zhaoIndex * 40}ms">
            <div class="zhao_book_cover"><img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy"></div>
            <h3 class="zhao_book_title">${zhaoEscape(zhaoItem.title)}</h3>
            <p class="zhao_book_author">${zhaoEscape(zhaoItem.author || '')}</p>
            <p class="zhao_book_rating">${Number(zhaoItem.rating).toFixed(1)} ${zhaoIcon('star')}</p>
          </a>`;
      }
      return `
        <a class="zhao_movie_card zhao_reveal" href="movie-detail.html?id=${zhaoItem.movie_id}" style="transition-delay: ${zhaoIndex * 40}ms">
          <div class="zhao_movie_poster">
            <img src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}海报" loading="lazy">
          </div>
          <h3 class="zhao_movie_title">${zhaoEscape(zhaoItem.title)}</h3>
          <p class="zhao_movie_rating">${Number(zhaoItem.rating).toFixed(1)}</p>
          <p class="zhao_movie_meta">${zhaoEscape(zhaoItem.year)}</p>
        </a>`;
    })
    .join('');
  zhaoInitReveal(zhaoHost);
}

/* ============================================================
   初始化
   ============================================================ */
async function zhaoInitDetail() {
  const zhaoIsBook = zhaoDetailState.type === 'book';
  if (!zhaoDetailState.id) {
    zhaoRenderDetailError('缺少有效的条目 id，请从列表页点击进入');
    return;
  }
  try {
    const zhaoData = zhaoIsBook
      ? await zhaoApi.books.detail(zhaoDetailState.id)
      : await zhaoApi.movies.detail(zhaoDetailState.id);
    zhaoRenderDetail(zhaoData);
    zhaoRenderRelated(zhaoData.related);
    zhaoLoadReviews(1);
  } catch (zhaoError) {
    zhaoRenderDetailError(zhaoError.message || '详情加载失败');
    console.error('[zhao_detail] 详情加载失败：', zhaoError);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  zhaoBindReviewForm();
  zhaoBindReviewList();
  zhaoInitDetail();
});
