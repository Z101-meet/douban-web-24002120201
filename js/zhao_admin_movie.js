/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_admin_movie.js（后台电影管理脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：电影管理页逻辑。调用 /api/admin/movies 系列接口完成
 *       列表分页、关键字搜索、新增、编辑与删除，全部为真实数据库操作。
 */

const zhaoMovieState = { page: 1, size: 8, kw: '', editingId: null, rows: new Map() };
let zhaoMovieModal = null;

/** 读取表单内容 */
function zhaoMovieFormValue() {
  const zhaoValue = (zhaoId) => document.getElementById(zhaoId).value.trim();
  return {
    title: zhaoValue('zhao_movie_title'),
    original_title: zhaoValue('zhao_movie_original'),
    cover: zhaoValue('zhao_movie_cover'),
    director: zhaoValue('zhao_movie_director'),
    actors: zhaoValue('zhao_movie_actors'),
    year: zhaoValue('zhao_movie_year'),
    region: zhaoValue('zhao_movie_region'),
    genres: zhaoValue('zhao_movie_genres'),
    duration: zhaoValue('zhao_movie_duration'),
    rating: zhaoValue('zhao_movie_rating') || 0,
    rating_count: zhaoValue('zhao_movie_count') || 0,
    summary: zhaoValue('zhao_movie_summary')
  };
}

/** 填充表单（编辑时） */
function zhaoMovieFillForm(zhaoItem) {
  document.getElementById('zhao_movie_title').value = zhaoItem.title || '';
  document.getElementById('zhao_movie_original').value = zhaoItem.original_title || '';
  document.getElementById('zhao_movie_cover').value = zhaoItem.cover || '';
  document.getElementById('zhao_movie_director').value = zhaoItem.director || '';
  document.getElementById('zhao_movie_actors').value = zhaoItem.actors || '';
  document.getElementById('zhao_movie_year').value = zhaoItem.year || '';
  document.getElementById('zhao_movie_region').value = zhaoItem.region || '';
  document.getElementById('zhao_movie_genres').value = zhaoItem.genres || '';
  document.getElementById('zhao_movie_duration').value = zhaoItem.duration || '';
  document.getElementById('zhao_movie_rating').value = zhaoItem.rating || '';
  document.getElementById('zhao_movie_count').value = zhaoItem.rating_count || '';
  document.getElementById('zhao_movie_summary').value = zhaoItem.summary || '';
}

/** 表格行模板 */
function zhaoMovieRow(zhaoItem) {
  return `<tr>
    <td>${zhaoItem.movie_id}</td>
    <td><img class="zhao_admin_cover" src="${zhaoAdminAsset(zhaoItem.cover)}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy"></td>
    <td>
      <span class="zhao_admin_name" title="${zhaoEscape(zhaoItem.title)}">${zhaoEscape(zhaoItem.title)}</span>
      <span class="zhao_admin_sub">${zhaoEscape(zhaoItem.original_title || '—')}</span>
    </td>
    <td>${zhaoEscape(zhaoItem.director || '—')}</td>
    <td>${zhaoEscape(zhaoItem.year || '—')}</td>
    <td>${zhaoEscape(zhaoItem.genres || '—')}</td>
    <td><b>${Number(zhaoItem.rating || 0).toFixed(1)}</b></td>
    <td>${zhaoFormatCount(zhaoItem.rating_count)}</td>
    <td>
      <div class="zhao_admin_actions">
        <button class="zhao_admin_mini" type="button" data-edit="${zhaoItem.movie_id}">编辑</button>
        <button class="zhao_admin_mini is_danger" type="button" data-del="${zhaoItem.movie_id}">删除</button>
      </div>
    </td>
  </tr>`;
}

/** 加载电影列表 */
async function zhaoMovieLoad() {
  const zhaoTbody = document.getElementById('zhao_movie_tbody');
  zhaoAdminTableState(zhaoTbody, 9, '正在加载电影数据…');
  try {
    const zhaoData = await zhaoRequest(`/api/admin/movies?${zhaoQueryString(zhaoMovieState)}`);
    const zhaoList = zhaoData.list || [];
    zhaoMovieState.rows = new Map(zhaoList.map((zhaoItem) => [Number(zhaoItem.movie_id), zhaoItem]));

    if (!zhaoList.length) {
      zhaoAdminTableState(zhaoTbody, 9, zhaoMovieState.kw ? '没有匹配的电影，试试其他关键字' : '暂无电影数据，点击右上角新增');
    } else {
      zhaoTbody.innerHTML = zhaoList.map(zhaoMovieRow).join('');
    }

    const zhaoPages = Math.max(1, Math.ceil(Number(zhaoData.total) / Number(zhaoData.size)));
    document.getElementById('zhao_movie_summary').textContent =
      `共 ${zhaoData.total} 部电影 · 第 ${zhaoData.page} / ${zhaoPages} 页${zhaoMovieState.kw ? ` · 关键字「${zhaoMovieState.kw}」` : ''}`;

    zhaoRenderPagination('#zhao_movie_pagination', zhaoData, (zhaoPage) => {
      zhaoMovieState.page = zhaoPage;
      zhaoMovieLoad();
    });
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoAdminTableState(zhaoTbody, 9, zhaoError.message || '电影数据加载失败');
      zhaoToast(zhaoError.message || '电影数据加载失败', 'error');
    }
  }
}

/** 打开新增弹窗 */
function zhaoMovieOpenAdd() {
  zhaoMovieState.editingId = null;
  document.getElementById('zhao_movie_modal_title').textContent = '新增电影';
  document.getElementById('zhao_movie_form').reset();
  zhaoMovieModal.open();
  document.getElementById('zhao_movie_title').focus();
}

/** 打开编辑弹窗 */
function zhaoMovieOpenEdit(zhaoId) {
  const zhaoItem = zhaoMovieState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    zhaoToast('该电影数据已过期，请刷新列表', 'error');
    return;
  }
  zhaoMovieState.editingId = Number(zhaoId);
  document.getElementById('zhao_movie_modal_title').textContent = `编辑电影 · ${zhaoItem.title}`;
  zhaoMovieFillForm(zhaoItem);
  zhaoMovieModal.open();
}

/** 保存（新增或修改） */
async function zhaoMovieSave() {
  const zhaoBody = zhaoMovieFormValue();
  if (!zhaoBody.title) {
    zhaoToast('电影名称不能为空', 'error');
    return;
  }
  const zhaoBtn = document.getElementById('zhao_movie_save');
  const zhaoEditing = zhaoMovieState.editingId;
  zhaoBtn.disabled = true;
  zhaoBtn.textContent = '保存中…';
  try {
    if (zhaoEditing) {
      await zhaoRequest(`/api/admin/movies/${zhaoEditing}`, { method: 'PUT', body: zhaoBody });
    } else {
      await zhaoRequest('/api/admin/movies', { method: 'POST', body: zhaoBody });
    }
    zhaoToast(zhaoEditing ? '电影修改成功' : '电影新增成功');
    zhaoMovieModal.close();
    await zhaoMovieLoad();
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoToast(zhaoError.message || '保存失败', 'error');
    }
  } finally {
    zhaoBtn.disabled = false;
    zhaoBtn.textContent = '保存';
  }
}

/** 删除电影 */
function zhaoMovieDelete(zhaoId) {
  const zhaoItem = zhaoMovieState.rows.get(Number(zhaoId));
  if (!zhaoItem) {
    return;
  }
  zhaoAdminConfirm(`确定删除电影《${zhaoItem.title}》吗？删除后不可恢复。`, async () => {
    await zhaoRequest(`/api/admin/movies/${zhaoId}`, { method: 'DELETE' });
    zhaoToast('电影已删除');
    if (zhaoMovieState.page > 1 && zhaoMovieState.rows.size === 1) {
      zhaoMovieState.page -= 1;
    }
    await zhaoMovieLoad();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (!zhaoAdminGuard()) {
    return;
  }
  zhaoAdminRenderLayout();
  zhaoMovieModal = zhaoAdminModal('#zhao_movie_modal');
  zhaoMovieLoad();

  const zhaoKwInput = document.getElementById('zhao_movie_kw');
  const zhaoSearch = () => {
    zhaoMovieState.kw = zhaoKwInput.value.trim();
    zhaoMovieState.page = 1;
    zhaoMovieLoad();
  };

  document.getElementById('zhao_movie_search').addEventListener('click', zhaoSearch);
  zhaoKwInput.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Enter') {
      zhaoEvent.preventDefault();
      zhaoSearch();
    }
  });
  zhaoKwInput.addEventListener('input', zhaoAdminDebounce(zhaoSearch, 450));

  document.getElementById('zhao_movie_reset').addEventListener('click', () => {
    zhaoKwInput.value = '';
    zhaoMovieState.kw = '';
    zhaoMovieState.page = 1;
    zhaoMovieLoad();
  });

  document.getElementById('zhao_movie_add').addEventListener('click', zhaoMovieOpenAdd);
  document.getElementById('zhao_movie_save').addEventListener('click', zhaoMovieSave);

  document.getElementById('zhao_movie_tbody').addEventListener('click', (zhaoEvent) => {
    const zhaoEditBtn = zhaoEvent.target.closest('[data-edit]');
    if (zhaoEditBtn) {
      zhaoMovieOpenEdit(zhaoEditBtn.dataset.edit);
      return;
    }
    const zhaoDelBtn = zhaoEvent.target.closest('[data-del]');
    if (zhaoDelBtn) {
      zhaoMovieDelete(zhaoDelBtn.dataset.del);
    }
  });
});
