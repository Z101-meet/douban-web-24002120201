/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_profile.js（个人中心脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心逻辑。职责：
 *       1. 校验登录态并读取当前用户信息（未登录跳转登录页）
 *       2. 个人资料修改（头像选择、昵称 / 邮箱 / 手机号）
 *       3. 我的收藏（电影 / 图书切换、分页、取消收藏）
 *       4. 我的短评（分页、删除）
 */

const zhaoProfileState = {
  user: null,
  view: 'profile',
  favType: 'movie',
  favPage: 1,
  reviewPage: 1,
  avatar: 'images/avatar/avatar-default.svg'
};

const ZHAO_AVATAR_LIST = [
  'images/avatar/avatar-default.svg',
  'images/avatar/avatar-02.svg',
  'images/avatar/avatar-03.svg',
  'images/avatar/avatar-04.svg'
];

const ZHAO_EMAIL_REG = /^[\w.-]+@[\w-]+\.[\w.]+$/;
const ZHAO_PHONE_REG = /^1[3-9]\d{9}$/;

/* ============================================================
   视图切换与资料渲染
   ============================================================ */
function zhaoSwitchProfileView(zhaoView) {
  zhaoProfileState.view = zhaoView;
  document.querySelectorAll('.zhao_profile_view').forEach((zhaoNode) => {
    zhaoNode.hidden = zhaoNode.id !== `zhao_view_${zhaoView}`;
  });
  document.querySelectorAll('.zhao_profile_nav button').forEach((zhaoBtn) => {
    zhaoBtn.classList.toggle('is_active', zhaoBtn.dataset.view === zhaoView);
  });
  history.replaceState(null, '', zhaoView === 'profile' ? 'profile.html' : `profile.html#${zhaoView}`);
}

function zhaoRenderAvatarPicker() {
  const zhaoHost = document.getElementById('zhao_avatar_picker');
  zhaoHost.innerHTML = ZHAO_AVATAR_LIST.map(
    (zhaoSrc) => `<button class="zhao_avatar_option${zhaoSrc === zhaoProfileState.avatar ? ' is_active' : ''}" type="button" data-avatar="${zhaoSrc}">
      <img src="${zhaoSrc}" alt="头像选项">
    </button>`
  ).join('');
}

function zhaoRenderProfileUser(zhaoUser) {
  zhaoProfileState.user = zhaoUser;
  zhaoProfileState.avatar = zhaoUser.avatar || ZHAO_AVATAR_LIST[0];
  document.getElementById('zhao_side_avatar').src = zhaoProfileState.avatar;
  document.getElementById('zhao_side_nick').textContent = zhaoUser.nickname || zhaoUser.username;
  document.getElementById('zhao_side_uname').textContent = `@${zhaoUser.username}`;
  document.getElementById('zhao_side_fav').textContent = zhaoUser.favorite_count || 0;
  document.getElementById('zhao_side_review').textContent = zhaoUser.review_count || 0;

  document.getElementById('zhao_profile_nickname').value = zhaoUser.nickname || '';
  document.getElementById('zhao_profile_email').value = zhaoUser.email || '';
  document.getElementById('zhao_profile_phone').value = zhaoUser.phone || '';
  zhaoRenderAvatarPicker();
}

/** 重新拉取统计数字（收藏数 / 短评数） */
async function zhaoRefreshProfileCounts() {
  try {
    const zhaoUser = await zhaoApi.user.info();
    if (zhaoProfileState.user) {
      zhaoProfileState.user.favorite_count = zhaoUser.favorite_count;
      zhaoProfileState.user.review_count = zhaoUser.review_count;
    }
    document.getElementById('zhao_side_fav').textContent = zhaoUser.favorite_count || 0;
    document.getElementById('zhao_side_review').textContent = zhaoUser.review_count || 0;
    const zhaoCached = zhaoGetUser();
    if (zhaoCached) {
      zhaoSaveAuth(zhaoGetToken(), { ...zhaoCached, favorite_count: zhaoUser.favorite_count, review_count: zhaoUser.review_count });
    }
  } catch (zhaoError) {
    console.warn('[zhao_profile] 统计刷新失败：', zhaoError);
  }
}

/* ============================================================
   我的收藏
   ============================================================ */
function zhaoFavoriteItemHtml(zhaoItem) {
  const zhaoIsMovie = zhaoProfileState.favType === 'movie';
  const zhaoLink = zhaoIsMovie ? `movie-detail.html?id=${zhaoItem.item_id}` : `book-detail.html?id=${zhaoItem.item_id}`;
  return `
    <div class="zhao_my_item">
      <img class="zhao_my_thumb" src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      <div class="zhao_my_body">
        <a class="zhao_my_title" href="${zhaoLink}">${zhaoEscape(zhaoItem.title)}</a>
        <p class="zhao_my_meta">评分 ${Number(zhaoItem.rating).toFixed(1)} · ${zhaoEscape(zhaoItem.extra || '')}</p>
        <p class="zhao_my_meta">收藏于 ${zhaoFormatDate(zhaoItem.fav_time)}</p>
      </div>
      <div class="zhao_my_actions">
        <button class="zhao_btn is_small is_plain" type="button" data-remove-fav="${zhaoItem.item_id}">取消收藏</button>
      </div>
    </div>`;
}

async function zhaoLoadFavorites(zhaoPage) {
  zhaoProfileState.favPage = zhaoPage;
  const zhaoHost = document.getElementById('zhao_favorite_list');
  zhaoHost.innerHTML = '<div class="zhao_empty">正在加载收藏…</div>';
  try {
    const zhaoData = await zhaoApi.favorite.list({ type: zhaoProfileState.favType, page: zhaoPage, size: 6 });
    document.getElementById('zhao_fav_summary').textContent = `共 ${zhaoData.total} 条`;
    zhaoHost.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem) => zhaoFavoriteItemHtml(zhaoItem)).join('')
      : '<div class="zhao_empty">还没有收藏，去首页发现喜欢的电影和图书吧</div>';
    zhaoRenderPagination('#zhao_favorite_pagination', zhaoData, (zhaoNextPage) => {
      zhaoLoadFavorites(zhaoNextPage);
      zhaoSmoothTo('#zhao_view_favorite');
    });
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<div class="zhao_empty">${zhaoEscape(zhaoError.message || '收藏加载失败')}</div>`;
  }
}

/* ============================================================
   我的短评
   ============================================================ */
function zhaoMyReviewItemHtml(zhaoItem) {
  const zhaoIsMovie = zhaoItem.type === 'movie';
  const zhaoLink = zhaoIsMovie ? `movie-detail.html?id=${zhaoItem.item_id}` : `book-detail.html?id=${zhaoItem.item_id}`;
  return `
    <div class="zhao_my_item">
      <img class="zhao_my_thumb" src="${zhaoEscape(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}封面" loading="lazy">
      <div class="zhao_my_body">
        <a class="zhao_my_title" href="${zhaoLink}">${zhaoEscape(zhaoItem.title)}</a>
        <p class="zhao_my_meta">${zhaoIsMovie ? '电影' : '图书'} · <span class="zhao_stars">${zhaoStars(zhaoItem.score)}</span> · ${zhaoFormatDate(zhaoItem.created_at)}</p>
        <p class="zhao_my_content">${zhaoEscape(zhaoItem.content)}</p>
      </div>
      <div class="zhao_my_actions">
        <button class="zhao_btn is_small is_plain" type="button" data-remove-review="${zhaoItem.review_id}">删除短评</button>
      </div>
    </div>`;
}

async function zhaoLoadMyReviews(zhaoPage) {
  zhaoProfileState.reviewPage = zhaoPage;
  const zhaoHost = document.getElementById('zhao_my_review_list');
  zhaoHost.innerHTML = '<div class="zhao_empty">正在加载短评…</div>';
  try {
    const zhaoData = await zhaoApi.reviews.my({ page: zhaoPage, size: 6 });
    document.getElementById('zhao_review_summary').textContent = `共 ${zhaoData.total} 条`;
    zhaoHost.innerHTML = zhaoData.list.length
      ? zhaoData.list.map((zhaoItem) => zhaoMyReviewItemHtml(zhaoItem)).join('')
      : '<div class="zhao_empty">还没有发表过短评，去详情页写下第一条吧</div>';
    zhaoRenderPagination('#zhao_my_review_pagination', zhaoData, (zhaoNextPage) => {
      zhaoLoadMyReviews(zhaoNextPage);
      zhaoSmoothTo('#zhao_view_review');
    });
  } catch (zhaoError) {
    zhaoHost.innerHTML = `<div class="zhao_empty">${zhaoEscape(zhaoError.message || '短评加载失败')}</div>`;
  }
}

/* ============================================================
   事件绑定
   ============================================================ */
function zhaoBindProfileEvents() {
  document.querySelectorAll('.zhao_profile_nav button').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => zhaoSwitchProfileView(zhaoBtn.dataset.view));
  });

  document.getElementById('zhao_avatar_picker').addEventListener('click', (zhaoEvent) => {
    const zhaoOption = zhaoEvent.target.closest('[data-avatar]');
    if (!zhaoOption) {
      return;
    }
    zhaoProfileState.avatar = zhaoOption.dataset.avatar;
    document.querySelectorAll('#zhao_avatar_picker .zhao_avatar_option').forEach((zhaoNode) => {
      zhaoNode.classList.toggle('is_active', zhaoNode === zhaoOption);
    });
  });

  document.getElementById('zhao_profile_form').addEventListener('submit', async (zhaoEvent) => {
    zhaoEvent.preventDefault();
    const zhaoNickname = document.getElementById('zhao_profile_nickname').value.trim();
    const zhaoEmail = document.getElementById('zhao_profile_email').value.trim();
    const zhaoPhone = document.getElementById('zhao_profile_phone').value.trim();
    if (!zhaoNickname) {
      zhaoToast('昵称不能为空', 'error');
      return;
    }
    if (zhaoEmail && !ZHAO_EMAIL_REG.test(zhaoEmail)) {
      zhaoToast('邮箱格式不正确', 'error');
      return;
    }
    if (zhaoPhone && !ZHAO_PHONE_REG.test(zhaoPhone)) {
      zhaoToast('手机号格式不正确', 'error');
      return;
    }
    const zhaoSubmit = document.getElementById('zhao_profile_submit');
    zhaoSubmit.disabled = true;
    zhaoSubmit.textContent = '保存中…';
    try {
      const zhaoUpdated = await zhaoApi.user.updateProfile({
        nickname: zhaoNickname,
        email: zhaoEmail,
        phone: zhaoPhone,
        avatar: zhaoProfileState.avatar
      });
      const zhaoCached = zhaoGetUser() || {};
      zhaoSaveAuth(zhaoGetToken(), { ...zhaoCached, ...zhaoUpdated });
      zhaoRenderHeader();
      zhaoRenderProfileUser({
        ...zhaoUpdated,
        favorite_count: zhaoProfileState.user ? zhaoProfileState.user.favorite_count : 0,
        review_count: zhaoProfileState.user ? zhaoProfileState.user.review_count : 0
      });
      zhaoToast('资料已更新');
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '保存失败，请稍后重试', 'error');
    } finally {
      zhaoSubmit.disabled = false;
      zhaoSubmit.textContent = '保存修改';
    }
  });

  document.querySelectorAll('[data-fav-type]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      if (zhaoBtn.classList.contains('is_active')) {
        return;
      }
      zhaoProfileState.favType = zhaoBtn.dataset.favType;
      document.querySelectorAll('[data-fav-type]').forEach((zhaoNode) => zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn));
      zhaoLoadFavorites(1);
    });
  });

  document.getElementById('zhao_favorite_list').addEventListener('click', async (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-remove-fav]');
    if (!zhaoBtn) {
      return;
    }
    zhaoBtn.disabled = true;
    try {
      await zhaoApi.favorite.toggle(Number(zhaoBtn.dataset.removeFav), zhaoProfileState.favType);
      zhaoToast('已取消收藏');
      zhaoLoadFavorites(zhaoProfileState.favPage);
      zhaoRefreshProfileCounts();
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '操作失败', 'error');
      zhaoBtn.disabled = false;
    }
  });

  document.getElementById('zhao_my_review_list').addEventListener('click', async (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-remove-review]');
    if (!zhaoBtn || !window.confirm('确定要删除这条短评吗？')) {
      return;
    }
    zhaoBtn.disabled = true;
    try {
      await zhaoApi.reviews.remove(Number(zhaoBtn.dataset.removeReview));
      zhaoToast('短评已删除');
      zhaoLoadMyReviews(zhaoProfileState.reviewPage);
      zhaoRefreshProfileCounts();
    } catch (zhaoError) {
      zhaoToast(zhaoError.message || '删除失败', 'error');
      zhaoBtn.disabled = false;
    }
  });
}

/* ============================================================
   初始化
   ============================================================ */
async function zhaoInitProfile() {
  if (!zhaoIsLogin()) {
    zhaoToast('请先登录后查看个人中心', 'error');
    setTimeout(() => {
      window.location.href = `login.html?redirect=${encodeURIComponent('profile.html')}`;
    }, 700);
    return;
  }
  zhaoBindProfileEvents();
  try {
    const zhaoUser = await zhaoApi.user.info();
    zhaoRenderProfileUser(zhaoUser);
    zhaoLoadFavorites(1);
    zhaoLoadMyReviews(1);
  } catch (zhaoError) {
    console.error('[zhao_profile] 用户信息加载失败：', zhaoError);
    zhaoToast(zhaoError.message || '用户信息加载失败', 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const zhaoHash = window.location.hash.replace('#', '');
  const zhaoInitialView = ['favorite', 'review'].includes(zhaoHash) ? zhaoHash : 'profile';
  zhaoSwitchProfileView(zhaoInitialView);
  zhaoInitProfile();
});
