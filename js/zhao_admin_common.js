/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_admin_common.js（后台管理公共脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台四个页面共用的逻辑。职责：
 *       1. zhaoAdminGuard() 登录态与管理员身份校验（未登录直接跳登录页并带回跳地址）
 *       2. zhaoAdminRenderLayout() 渲染侧边栏导航与顶栏用户区
 *       3. zhaoAdminModal() / zhaoAdminConfirm() 弹窗与二次确认
 *       4. zhaoAdminAsset() 等后台通用小工具
 */

/* ============================================================
   一、后台菜单与登录校验
   ============================================================ */
const ZHAO_ADMIN_MENU = [
  { key: 'dashboard', text: '数据仪表盘', href: 'dashboard.html', icon: 'grid' },
  { key: 'movie', text: '电影管理', href: 'movie-manage.html', icon: 'film' },
  { key: 'book', text: '图书管理', href: 'book-manage.html', icon: 'book' },
  { key: 'user', text: '用户管理', href: 'user-manage.html', icon: 'user' }
];

/** 当前后台页面文件名 */
function zhaoAdminFile() {
  return window.location.pathname.split('/').pop() || 'dashboard.html';
}

/** 后台登录页地址（登录成功后回跳到当前后台页） */
function zhaoAdminLoginUrl() {
  return `../login.html?redirect=${encodeURIComponent(`admin/${zhaoAdminFile()}`)}`;
}

/** 登录校验：未登录跳登录页，非管理员回到前台首页 */
function zhaoAdminGuard() {
  if (!zhaoIsLogin()) {
    window.location.replace(zhaoAdminLoginUrl());
    return false;
  }
  const zhaoUser = zhaoGetUser();
  if (!zhaoUser || zhaoUser.role !== 'admin') {
    zhaoToast('仅管理员可访问后台管理', 'error');
    setTimeout(() => {
      window.location.replace('../index.html');
    }, 900);
    return false;
  }
  return true;
}

/** 后台页面引用项目根目录下的图片资源（数据库存的是相对根目录路径） */
function zhaoAdminAsset(zhaoPath) {
  const zhaoValue = String(zhaoPath || '').trim();
  if (!zhaoValue) {
    return '../images/avatar/avatar-default.svg';
  }
  if (/^(https?:)?\/\//i.test(zhaoValue)) {
    return zhaoValue;
  }
  return `../${zhaoValue.replace(/^\.?\//, '')}`;
}

/** 退出后台登录 */
function zhaoAdminLogout() {
  zhaoClearAuth();
  window.location.replace('../login.html');
}

/* ============================================================
   二、侧边栏与顶栏渲染
   ============================================================ */
function zhaoAdminRenderLayout() {
  const zhaoSide = document.getElementById('zhao_admin_side');
  const zhaoTopbar = document.getElementById('zhao_admin_topbar');
  const zhaoPage = document.body.dataset.page || 'dashboard';
  const zhaoUser = zhaoGetUser() || {};

  if (zhaoSide) {
    const zhaoNavHtml = ZHAO_ADMIN_MENU.map((zhaoItem) => `
      <a class="zhao_admin_nav_link${zhaoItem.key === zhaoPage ? ' is_active' : ''}" href="${zhaoItem.href}">
        ${zhaoIcon(zhaoItem.icon)}<span>${zhaoItem.text}</span>
      </a>`).join('');
    zhaoSide.innerHTML = `
      <div class="zhao_admin_brand">
        <span class="zhao_admin_brand_mark">豆</span>
        <span class="zhao_admin_brand_text"><b>豆瓣后台</b><span>zhao admin</span></span>
      </div>
      <nav class="zhao_admin_nav" aria-label="后台导航">
        <span class="zhao_admin_nav_label">内容与用户</span>
        ${zhaoNavHtml}
      </nav>
      <div class="zhao_admin_side_foot">
        <a class="zhao_admin_side_link" href="../index.html">${zhaoIcon('arrow-left')}<span>返回前台</span></a>
        <button class="zhao_admin_side_link" type="button" id="zhao_admin_side_logout">${zhaoIcon('logout')}<span>退出登录</span></button>
      </div>`;
  }

  if (zhaoTopbar) {
    zhaoTopbar.innerHTML = `
      <div class="zhao_admin_heading">
        <h1>${zhaoEscape(document.body.dataset.title || '后台管理')}</h1>
        <p>${zhaoEscape(document.body.dataset.sub || '')}</p>
      </div>
      <div class="zhao_admin_user">
        <img src="${zhaoAdminAsset(zhaoUser.avatar || 'images/avatar/avatar-default.svg')}" alt="${zhaoEscape(zhaoUser.nickname || '管理员')}">
        <span class="zhao_admin_user_info">
          <b>${zhaoEscape(zhaoUser.nickname || zhaoUser.username || '管理员')}</b>
          <span>${zhaoUser.role === 'admin' ? '管理员' : '普通用户'} · ID ${zhaoEscape(String(zhaoUser.user_id || '-'))}</span>
        </span>
        <button class="zhao_admin_logout" type="button" id="zhao_admin_logout">${zhaoIcon('logout')}<span>退出</span></button>
      </div>`;
  }

  ['zhao_admin_side_logout', 'zhao_admin_logout'].forEach((zhaoId) => {
    const zhaoBtn = document.getElementById(zhaoId);
    if (zhaoBtn) {
      zhaoBtn.addEventListener('click', zhaoAdminLogout);
    }
  });
}

/* ============================================================
   三、弹窗与二次确认
   ============================================================ */

/**
 * 绑定一个已存在于页面的弹窗
 * @param {string} zhaoSelector 弹窗根节点选择器
 */
function zhaoAdminModal(zhaoSelector) {
  const zhaoNode = document.querySelector(zhaoSelector);
  const zhaoOpen = () => {
    zhaoNode.classList.add('is_open');
    document.body.classList.add('is_modal_open');
  };
  const zhaoClose = () => {
    zhaoNode.classList.remove('is_open');
    document.body.classList.remove('is_modal_open');
  };
  zhaoNode.querySelectorAll('[data-close]').forEach((zhaoEl) => {
    zhaoEl.addEventListener('click', zhaoClose);
  });
  document.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Escape' && zhaoNode.classList.contains('is_open')) {
      zhaoClose();
    }
  });
  return { open: zhaoOpen, close: zhaoClose, node: zhaoNode };
}

/** 二次确认弹窗（删除等危险操作） */
function zhaoAdminConfirm(zhaoMessage, zhaoOnConfirm) {
  let zhaoBox = document.getElementById('zhao_admin_confirm');
  if (!zhaoBox) {
    zhaoBox = document.createElement('div');
    zhaoBox.id = 'zhao_admin_confirm';
    zhaoBox.className = 'zhao_admin_modal is_confirm';
    zhaoBox.innerHTML = `
      <div class="zhao_admin_modal_mask" data-close="1"></div>
      <div class="zhao_admin_modal_panel">
        <div class="zhao_admin_modal_head">
          <h2>操作确认</h2>
          <button class="zhao_admin_close" type="button" data-close="1" aria-label="关闭">×</button>
        </div>
        <div class="zhao_admin_modal_body">
          <p class="zhao_admin_confirm_text" id="zhao_admin_confirm_text"></p>
        </div>
        <div class="zhao_admin_modal_foot">
          <button class="zhao_admin_btn is_plain" type="button" data-close="1">取消</button>
          <button class="zhao_admin_btn is_danger" type="button" id="zhao_admin_confirm_ok">确认删除</button>
        </div>
      </div>`;
    document.body.appendChild(zhaoBox);
    zhaoBox.querySelectorAll('[data-close]').forEach((zhaoEl) => {
      zhaoEl.addEventListener('click', () => {
        zhaoBox.classList.remove('is_open');
        document.body.classList.remove('is_modal_open');
      });
    });
  }
  const zhaoModal = zhaoAdminModal('#zhao_admin_confirm');
  document.getElementById('zhao_admin_confirm_text').textContent = zhaoMessage;
  const zhaoOk = document.getElementById('zhao_admin_confirm_ok');
  zhaoOk.disabled = false;
  zhaoOk.textContent = '确认删除';
  zhaoOk.onclick = async () => {
    zhaoOk.disabled = true;
    zhaoOk.textContent = '处理中…';
    try {
      await zhaoOnConfirm();
      zhaoModal.close();
    } catch (zhaoError) {
      zhaoOk.disabled = false;
      zhaoOk.textContent = '确认删除';
    }
  };
  zhaoModal.open();
}

/* ============================================================
   四、通用小工具
   ============================================================ */

/** 输入防抖，用于表格关键字搜索 */
function zhaoAdminDebounce(zhaoFn, zhaoDelay = 400) {
  let zhaoTimer = null;
  return (...zhaoArgs) => {
    clearTimeout(zhaoTimer);
    zhaoTimer = setTimeout(() => zhaoFn(...zhaoArgs), zhaoDelay);
  };
}

/** 表格加载中 / 空数据占位行 */
function zhaoAdminTableState(zhaoTbody, zhaoColspan, zhaoText) {
  zhaoTbody.innerHTML = `<tr class="zhao_admin_loading_row"><td colspan="${zhaoColspan}">${zhaoEscape(zhaoText)}</td></tr>`;
}
