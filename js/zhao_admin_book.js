/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_admin_book.js（后台图书管理脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：图书管理页逻辑。调用 /api/admin/books 系列接口完成
 *       列表分页、关键字搜索、新增、编辑与删除。
 */

const zhaoBookState = { page: 1, size: 8, kw: '', editingId: null, rows: new Map() };
let zhaoBookModal = null;

/** 读取表单内容 */
function zhaoBookFormValue() {
  const zhaoValue = (zhaoId) => document.getElementById(zhaoId).value.trim();
  return {
    title: zhaoValue('zhao_book_title'),
    author: zhaoValue('zhao_book_author'),
    publisher: zhaoValue('zhao_book_publisher'),
    publish_date: zhaoValue('zhao_book_date'),
    isbn: zhaoValue('zhao_book_isbn'),
    price: zhaoValue('zhao_book_price') || 0,
    rating: zhaoValue('zhao_book_rating') || 0,
    rating_count: zhaoValue('zhao_book_count') || 0,
    cover: zhaoValue('zhao_book_cover'),
    summary: zhaoValue('zhao_book_summary')
  };
}

/** 填充表单（编辑时） */
function zhaoBookFillForm(zhaoItem) {
  document.getElementById('zhao_book_title').value = zhaoItem.title || '';
  document.getElementById('zhao_book_author').value = zhaoItem.author || '';
  document.getElementById('zhao_book_publisher').value = zhaoItem.publisher || '';
  document.getElementById('zhao_book_date').value = zhaoItem.publish_date || '';
  document.getElementById('zhao_book_isbn').value = zhaoItem.isbn || '';
  document.getElementById('zhao_book_price').value = zhaoItem.price || '';
  document.getElementById('zhao_book_rating').value = zhaoItem.rating || '';
  document.getElementById('zhao_book_count').value = zhaoItem.rating_count || '';
  document.getElementById('zhao_book_cover').value = zhaoItem.cover || '';
  document.getElementById('zhao_book_summary').value = zhaoItem.summary || '';
}

/** 表格行模板 */
function zhaoBookRow(zhaoItem) {
  return `<tr>
    <td>${zhaoItem.book_id}</td>
    <td><img class="zhao_admin_cover" src="${zhaoAdminAsset(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy"></td>
    <td>
      <span class="zhao_admin_name" title="${zhaoEscape(zhaoItem.title)}">${zhaoEscape(zhaoItem.title)}</span>
      <span class="zhao_admin_sub">ISBN ${zhaoEscape(zhaoItem.isbn || '—')}</span>
    </td>
    <td>${zhaoEscape(zhaoItem.author || '—')}</td>
    <td>${zhaoEscape(zhaoItem.publisher || '—')}</td>
    <td>${zhaoEscape(zhaoItem.publish_date || '—')}</td>
    <td>¥${Number(zhaoItem.price || 0).toFixed(2)}</td>
    <td><b>${Number(zhaoItem.rating || 0).toFixed(1)}</b></td>
    <td>${zhaoFormatCount(zhaoItem.rating_count)}</td>
    <td>
      <div class="zhao_admin_actions">
        <button class="zhao_admin_mini" type="button" data-edit="${zhaoItem.book_id}">编辑</button>
        <button class="zhao_admin_mini is_danger" type="button" data-del="${zhaoItem.book_id}">删除</button>
      </div>
    </td>
  </tr>`;
}

/** 加载图书列表 */
async function zhaoBookLoad() {
  const zhaoTbody = document.getElementById('zhao_book_tbody');
  zhaoAdminTableState(zhaoTbody, 10, '正在加载图书数据…');
  try {
    const zhaoData = await zhaoRequest(`/api/admin/books?${zhaoQueryString(zhaoBookState)}`);
    const zhaoList = zhaoData.list || [];
    zhaoBookState.rows = new Map(zhaoList.map((zhaoItem) => [Number(zhaoItem.book_id), zhaoItem]));

    if (!zhaoList.length) {
      zhaoAdminTableState(zhaoTbody, 10, zhaoBookState.kw ? '没有匹配的图书，试试其他关键字' : '暂无图书数据，点击右上角新增');
    } else {
      zhaoTbody.innerHTML = zhaoList.map(zhaoBookRow).join('');
    }

    const zhaoPages = Math.max(1, Math.ceil(Number(zhaoData.total) / Number(zhaoData.size)));
    document.getElementById('zhao_book_summary').textContent =
      `共 ${zhaoData.total} 本图书 · 第 ${zhaoData.page} / ${zhaoPages} 页${zhaoBookState.kw ? ` · 关键字「${zhaoBookState.kw}」` : ''}`;

    zhaoRenderPagination('#zhao_book_pagination', zhaoData, (zhaoPage) => {
      zhaoBookState.page = zhaoPage;
      zhaoBookLoad();
    });
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoAdminTableState(zhaoTbody, 10, zhaoError.message || '图书数据加载失败');
      zhaoToast(zhaoError.message || '图书数据加载失败', 'error');
    }
  }
}

/** 打开新增弹窗 */
function zhaoBookOpenAdd() {
  zhaoBookState.editingId = null;
  document.getElementById('zhao_book_modal_title').textContent = '新增图书';
  document.getElementById('zhao_book_form').reset();
  zhaoBookModal.open();
  document.getElementById('zhao_book_title').focus();
}

/** 打开编辑弹窗 */
function zhaoBookOpenEdit(zhaoId) {
  const zhaoItem = zhaoBookState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    zhaoToast('该图书数据已过期，请刷新列表', 'error');
    return;
  }
  zhaoBookState.editingId = Number(zhaoId);
  document.getElementById('zhao_book_modal_title').textContent = `编辑图书 · ${zhaoItem.title}`;
  zhaoBookFillForm(zhaoItem);
  zhaoBookModal.open();
}

/** 保存（新增或修改） */
async function zhaoBookSave() {
  const zhaoBody = zhaoBookFormValue();
  if (!zhaoBody.title) {
    zhaoToast('书名不能为空', 'error');
    return;
  }
  const zhaoBtn = document.getElementById('zhao_book_save');
  const zhaoEditing = zhaoBookState.editingId;
  zhaoBtn.disabled = true;
  zhaoBtn.textContent = '保存中…';
  try {
    if (zhaoEditing) {
      await zhaoRequest(`/api/admin/books/${zhaoEditing}`, { method: 'PUT', body: zhaoBody });
    } else {
      await zhaoRequest('/api/admin/books', { method: 'POST', body: zhaoBody });
    }
    zhaoToast(zhaoEditing ? '图书修改成功' : '图书新增成功');
    zhaoBookModal.close();
    await zhaoBookLoad();
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoToast(zhaoError.message || '保存失败', 'error');
    }
  } finally {
    zhaoBtn.disabled = false;
    zhaoBtn.textContent = '保存';
  }
}

/** 删除图书 */
function zhaoBookDelete(zhaoId) {
  const zhaoItem = zhaoBookState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    return;
  }
  zhaoAdminConfirm(`确定删除图书《${zhaoItem.title}》吗？删除后不可恢复。`, async () => {
    await zhaoRequest(`/api/admin/books/${zhaoId}`, { method: 'DELETE' });
    zhaoToast('图书已删除');
    if (zhaoBookState.page > 1 && zhaoBookState.rows.size === 1) {
      zhaoBookState.page -= 1;
    }
    await zhaoBookLoad();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!zhaoAdminGuard()) {
    return;
  }
  zhaoAdminRenderLayout();
  zhaoBookModal = zhaoAdminModal('#zhao_book_modal');
  zhaoBookLoad();

  const zhaoKwInput = document.getElementById('zhao_book_kw');
  const zhaoSearch = () => {
    zhaoBookState.kw = zhaoKwInput.value.trim();
    zhaoBookState.page = 1;
    zhaoBookLoad();
  };

  document.getElementById('zhao_book_search').addEventListener('click', zhaoSearch);
  zhaoKwInput.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Enter') {
      zhaoEvent.preventDefault();
      zhaoSearch();
    }
  });
  zhaoKwInput.addEventListener('input', zhaoAdminDebounce(zhaoSearch, 450));

  document.getElementById('zhao_book_reset').addEventListener('click', () => {
    zhaoKwInput.value = '';
    zhaoBookState.kw = '';
    zhaoBookState.page = 1;
    zhaoBookLoad();
  });

  document.getElementById('zhao_book_add').addEventListener('click', zhaoBookOpenAdd);
  document.getElementById('zhao_book_save').addEventListener('click', zhaoBookSave);

  document.getElementById('zhao_book_tbody').addEventListener('click', (zhaoEvent) => {
    const zhaoEditBtn = zhaoEvent.target.closest('[data-edit]');
    if (zhaoEditBtn) {
      zhaoBookOpenEdit(zhaoEditBtn.dataset.edit);
      return;
    }
    const zhaoDelBtn = zhaoEvent.target.closest('[data-del]');
    if (zhaoDelBtn) {
      zhaoBookDelete(zhaoDelBtn.dataset.del);
    }
  });
});
