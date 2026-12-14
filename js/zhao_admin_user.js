/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_admin_user.js（后台用户管理脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户管理页逻辑。调用 /api/admin/users 系列接口完成
 *       列表分页、关键字搜索、新增、编辑（角色 / 状态）与删除；
 *       当前登录账号与内置 admin 账号不可删除。
 */

const zhaoUserState = { page: 1, size: 8, kw: '', editingId: null, rows: new Map() };
let zhaoUserModal = null;

/** 读取表单内容 */
function zhaoUserFormValue() {
  const zhaoValue = (zhaoId) => document.getElementById(zhaoId).value.trim();
  return {
    username: zhaoValue('zhao_user_username'),
    password: document.getElementById('zhao_user_password').value,
    nickname: zhaoValue('zhao_user_nickname'),
    email: zhaoValue('zhao_user_email'),
    phone: zhaoValue('zhao_user_phone'),
    role: document.getElementById('zhao_user_role').value,
    status: Number(document.getElementById('zhao_user_status').value)
  };
}

/** 表格行模板 */
function zhaoUserRow(zhaoItem) {
  const zhaoMe = zhaoGetUser() || {};
  const zhaoLocked = Number(zhaoItem.user_id) === Number(zhaoMe.user_id) || zhaoItem.username === 'admin';
  const zhaoRoleBadge = zhaoItem.role === 'admin'
    ? '<span class="zhao_admin_badge is_admin">管理员</span>'
    : '<span class="zhao_admin_badge">普通用户</span>';
  const zhaoStatusBadge = Number(zhaoItem.status) === 1
    ? '<span class="zhao_admin_badge is_on">正常</span>'
    : '<span class="zhao_admin_badge is_off">已禁用</span>';
  const zhaoDelTitle = zhaoLocked ? ' title="当前账号与内置管理员不可删除"' : '';
  return `<tr>
    <td>${zhaoItem.user_id}</td>
    <td><img class="zhao_admin_avatar" src="${zhaoAdminAsset(zhaoItem.avatar)}" alt="${zhaoEscape(zhaoItem.nickname)}" loading="lazy"></td>
    <td><span class="zhao_admin_name">${zhaoEscape(zhaoItem.username)}</span></td>
    <td>${zhaoEscape(zhaoItem.nickname || '—')}</td>
    <td>${zhaoEscape(zhaoItem.email || '—')}</td>
    <td>${zhaoEscape(zhaoItem.phone || '—')}</td>
    <td>${zhaoRoleBadge}</td>
    <td>${zhaoStatusBadge}</td>
    <td>${zhaoEscape(zhaoFormatDate(zhaoItem.created_at))}</td>
    <td>
      <div class="zhao_admin_actions">
        <button class="zhao_admin_mini" type="button" data-edit="${zhaoItem.user_id}">编辑</button>
        <button class="zhao_admin_mini is_danger" type="button" data-del="${zhaoItem.user_id}"${zhaoLocked ? ' disabled' : ''}${zhaoDelTitle}>删除</button>
      </div>
    </td>
  </tr>`;
}

/** 加载用户列表 */
async function zhaoUserLoad() {
  const zhaoTbody = document.getElementById('zhao_user_tbody');
  zhaoAdminTableState(zhaoTbody, 10, '正在加载用户数据…');
  try {
    const zhaoData = await zhaoRequest(`/api/admin/users?${zhaoQueryString(zhaoUserState)}`);
    const zhaoList = zhaoData.list || [];
    zhaoUserState.rows = new Map(zhaoList.map((zhaoItem) => [Number(zhaoItem.user_id), zhaoItem]));

    if (!zhaoList.length) {
      zhaoAdminTableState(zhaoTbody, 10, zhaoUserState.kw ? '没有匹配的用户，试试其他关键字' : '暂无用户数据');
    } else {
      zhaoTbody.innerHTML = zhaoList.map(zhaoUserRow).join('');
    }

    const zhaoPages = Math.max(1, Math.ceil(Number(zhaoData.total) / Number(zhaoData.size)));
    document.getElementById('zhao_user_summary').textContent =
      `共 ${zhaoData.total} 个账号 · 第 ${zhaoData.page} / ${zhaoPages} 页${zhaoUserState.kw ? ` · 关键字「${zhaoUserState.kw}」` : ''}`;

    zhaoRenderPagination('#zhao_user_pagination', zhaoData, (zhaoPage) => {
      zhaoUserState.page = zhaoPage;
      zhaoUserLoad();
    });
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoAdminTableState(zhaoTbody, 10, zhaoError.message || '用户数据加载失败');
      zhaoToast(zhaoError.message || '用户数据加载失败', 'error');
    }
  }
}

/** 打开新增弹窗 */
function zhaoUserOpenAdd() {
  zhaoUserState.editingId = null;
  document.getElementById('zhao_user_modal_title').textContent = '新增用户';
  document.getElementById('zhao_user_form').reset();
  const zhaoUsername = document.getElementById('zhao_user_username');
  zhaoUsername.disabled = false;
  zhaoUserModal.open();
  zhaoUsername.focus();
}

/** 打开编辑弹窗 */
function zhaoUserOpenEdit(zhaoId) {
  const zhaoItem = zhaoUserState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    zhaoToast('该用户数据已过期，请刷新列表', 'error');
    return;
  }
  zhaoUserState.editingId = Number(zhaoId);
  document.getElementById('zhao_user_modal_title').textContent = `编辑用户 · ${zhaoItem.username}`;
  const zhaoUsername = document.getElementById('zhao_user_username');
  zhaoUsername.value = zhaoItem.username || '';
  zhaoUsername.disabled = true;
  document.getElementById('zhao_user_password').value = '';
  document.getElementById('zhao_user_nickname').value = zhaoItem.nickname || '';
  document.getElementById('zhao_user_email').value = zhaoItem.email || '';
  document.getElementById('zhao_user_phone').value = zhaoItem.phone || '';
  document.getElementById('zhao_user_role').value = zhaoItem.role === 'admin' ? 'admin' : 'user';
  document.getElementById('zhao_user_status').value = Number(zhaoItem.status) === 1 ? '1' : '0';
  zhaoUserModal.open();
}

/** 保存（新增或修改） */
async function zhaoUserSave() {
  const zhaoBody = zhaoUserFormValue();
  const zhaoEditing = zhaoUserState.editingId;
  if (!zhaoEditing) {
    if (!/^[A-Za-z][A-Za-z0-9_]{3,15}$/.test(zhaoBody.username)) {
      zhaoToast('用户名需字母开头，4-16 位字母、数字或下划线', 'error');
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{6,20}$/.test(zhaoBody.password)) {
      zhaoToast('密码需 6-20 位，且同时包含字母与数字', 'error');
      return;
    }
  } else if (zhaoBody.password && !/^(?=.*[A-Za-z])(?=.*\d).{6,20}$/.test(zhaoBody.password)) {
    zhaoToast('密码需 6-20 位，且同时包含字母与数字', 'error');
    return;
  }

  const zhaoBtn = document.getElementById('zhao_user_save');
  zhaoBtn.disabled = true;
  zhaoBtn.textContent = '保存中…';
  try {
    if (zhaoEditing) {
      const zhaoUpdate = { ...zhaoBody };
      delete zhaoUpdate.username;
      if (!zhaoUpdate.password) {
        delete zhaoUpdate.password;
      }
      await zhaoRequest(`/api/admin/users/${zhaoEditing}`, { method: 'PUT', body: zhaoUpdate });
    } else {
      await zhaoRequest('/api/admin/users', { method: 'POST', body: zhaoBody });
    }
    zhaoToast(zhaoEditing ? '用户修改成功' : '用户新增成功');
    zhaoUserModal.close();
    await zhaoUserLoad();
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoToast(zhaoError.message || '保存失败', 'error');
    }
  } finally {
    zhaoBtn.disabled = false;
    zhaoBtn.textContent = '保存';
  }
}

/** 删除用户 */
function zhaoUserDelete(zhaoId) {
  const zhaoItem = zhaoUserState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    return;
  }
  zhaoAdminConfirm(`确定删除用户「${zhaoItem.username}」吗？删除后该账号将无法登录。`, async () => {
    await zhaoRequest(`/api/admin/users/${zhaoId}`, { method: 'DELETE' });
    zhaoToast('用户已删除');
    if (zhaoUserState.page > 1 && zhaoUserState.rows.size === 1) {
      zhaoUserState.page -= 1;
    }
    await zhaoUserLoad();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!zhaoAdminGuard()) {
    return;
  }
  zhaoAdminRenderLayout();
  zhaoUserModal = zhaoAdminModal('#zhao_user_modal');
  zhaoUserLoad();

  const zhaoKwInput = document.getElementById('zhao_user_kw');
  const zhaoSearch = () => {
    zhaoUserState.kw = zhaoKwInput.value.trim();
    zhaoUserState.page = 1;
    zhaoUserLoad();
  };

  document.getElementById('zhao_user_search').addEventListener('click', zhaoSearch);
  zhaoKwInput.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Enter') {
      zhaoEvent.preventDefault();
      zhaoSearch();
    }
  });
  zhaoKwInput.addEventListener('input', zhaoAdminDebounce(zhaoSearch, 450));

  document.getElementById('zhao_user_reset').addEventListener('click', () => {
    zhaoKwInput.value = '';
    zhaoUserState.kw = '';
    zhaoUserState.page = 1;
    zhaoUserLoad();
  });

  document.getElementById('zhao_user_add').addEventListener('click', zhaoUserOpenAdd);
  document.getElementById('zhao_user_save').addEventListener('click', zhaoUserSave);

  document.getElementById('zhao_user_tbody').addEventListener('click', (zhaoEvent) => {
    const zhaoEditBtn = zhaoEvent.target.closest('[data-edit]');
    if (zhaoEditBtn) {
      zhaoUserOpenEdit(zhaoEditBtn.dataset.edit);
      return;
    }
    const zhaoDelBtn = zhaoEvent.target.closest('[data-del]');
    if (zhaoDelBtn && !zhaoDelBtn.disabled) {
      zhaoUserDelete(zhaoDelBtn.dataset.del);
    }
  });
});
