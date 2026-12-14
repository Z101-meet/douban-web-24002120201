/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_ai.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 助手页脚本（ai.html）。职责：
 *       1. 拉取可用模型并支持切换（GET /api/chat/models）
 *       2. 智能对话 / 知识库问答两种模式的发送、多轮上下文、快捷提问
 *       3. 每次请求都在浏览器控制台打印「发送给大模型的数据」与「接收到的数据」
 *       4. 知识库文件上传（Base64）、列表渲染、删除与汇总统计
 */

const ZHAO_AI_STATE = {
  mode: 'chat',
  modelId: '',
  models: [],
  sending: false,
  history: { chat: [], kb: [] }
};

/** 两种模式各自的快捷提问 */
const ZHAO_AI_QUICK = {
  chat: ['推荐几部高分电影', '有哪些高分图书', '怎么收藏条目', '后台管理在哪里'],
  kb: ['知识库支持哪些文件格式？', '后台能改哪些内容？', '全站一共有多少个页面？']
};

const ZHAO_AI_MODE_TIP = {
  chat: '智能对话：结合站内电影 / 图书数据回答',
  kb: '知识库问答：先检索知识库片段，再由大模型组织回答'
};

/** 轻量 Markdown：加粗 + 换行（先转义，避免 XSS） */
function zhaoAiFormat(zhaoText) {
  return zhaoEscape(zhaoText)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');
}

/** 滚动到对话底部 */
function zhaoAiScroll() {
  const zhaoBody = document.getElementById('zhao_ai_body');
  if (zhaoBody) {
    zhaoBody.scrollTop = zhaoBody.scrollHeight;
  }
}

/**
 * 追加一条对话气泡
 * @param {'user'|'assistant'} zhaoRole
 * @param {string} zhaoHtml 已转义好的 HTML
 * @param {string} zhaoMeta 气泡下方的小字说明
 * @param {string} zhaoExtra 追加在气泡内的额外 HTML（如引用片段）
 */
function zhaoAiAppend(zhaoRole, zhaoHtml, zhaoMeta = '', zhaoExtra = '') {
  const zhaoBody = document.getElementById('zhao_ai_body');
  const zhaoQuick = document.getElementById('zhao_ai_quick');
  const zhaoHtmlBlock = `<div class="zhao_ai_msg${zhaoRole === 'user' ? ' is_user' : ''}">
    <span class="zhao_ai_msg_avatar">${zhaoRole === 'user' ? '我' : 'AI'}</span>
    <div class="zhao_ai_msg_main">
      <div class="zhao_ai_bubble">${zhaoHtml}</div>
      ${zhaoExtra}
      ${zhaoMeta ? `<div class="zhao_ai_meta">${zhaoEscape(zhaoMeta)}</div>` : ''}
    </div>
  </div>`;
  if (zhaoQuick) {
    zhaoQuick.insertAdjacentHTML('beforebegin', zhaoHtmlBlock);
  } else {
    zhaoBody.insertAdjacentHTML('beforeend', zhaoHtmlBlock);
  }
  zhaoAiScroll();
}

/** 显示「思考中」占位气泡，返回移除函数 */
function zhaoAiTyping() {
  const zhaoBody = document.getElementById('zhao_ai_body');
  const zhaoQuick = document.getElementById('zhao_ai_quick');
  const zhaoBlock = `<div class="zhao_ai_msg" id="zhao_ai_typing">
    <span class="zhao_ai_msg_avatar">AI</span>
    <div class="zhao_ai_msg_main"><div class="zhao_ai_bubble"><span class="zhao_ai_dots"><i></i><i></i><i></i></span></div></div>
  </div>`;
  if (zhaoQuick) {
    zhaoQuick.insertAdjacentHTML('beforebegin', zhaoBlock);
  } else {
    zhaoBody.insertAdjacentHTML('beforeend', zhaoBlock);
  }
  zhaoAiScroll();
  return () => {
    const zhaoNode = document.getElementById('zhao_ai_typing');
    if (zhaoNode) {
      zhaoNode.remove();
    }
  };
}

/** 渲染知识库引用片段 */
function zhaoAiHits(zhaoHits) {
  if (!Array.isArray(zhaoHits) || !zhaoHits.length) {
    return '';
  }
  const zhaoItems = zhaoHits
    .map((zhaoHit) => `<div class="zhao_ai_hit">
      <div class="zhao_ai_hit_head">
        <b>《${zhaoEscape(zhaoHit.file_name)}》第 ${zhaoHit.chunk_index} 段</b>
        <span>匹配度 ${zhaoHit.score}</span>
      </div>
      <p>${zhaoEscape(String(zhaoHit.content).slice(0, 150))}${String(zhaoHit.content).length > 150 ? '…' : ''}</p>
    </div>`)
    .join('');
  return `<div class="zhao_ai_hits"><div class="zhao_ai_hits_title">引用知识库片段 ${zhaoHits.length} 条</div>${zhaoItems}</div>`;
}

/** 当前模型的展示名 */
function zhaoAiModelLabel() {
  const zhaoModel = ZHAO_AI_STATE.models.find((item) => item.id === ZHAO_AI_STATE.modelId);
  return zhaoModel ? zhaoModel.label : '站内检索问答';
}

/** 刷新顶部横幅与状态文字 */
function zhaoAiRefreshStatus(zhaoState) {
  const zhaoBanner = document.getElementById('zhao_ai_banner_model');
  const zhaoStatus = document.getElementById('zhao_ai_status');
  const zhaoModel = ZHAO_AI_STATE.models.find((item) => item.id === ZHAO_AI_STATE.modelId);
  const zhaoText = zhaoModel && zhaoModel.available ? zhaoModel.label : '站内检索问答（未配置密钥）';
  if (zhaoBanner) {
    zhaoBanner.textContent = zhaoText;
  }
  if (zhaoStatus && zhaoState) {
    zhaoStatus.textContent = zhaoState;
  }
}

/** 渲染快捷提问按钮 */
function zhaoAiRenderQuick() {
  const zhaoHost = document.getElementById('zhao_ai_quick');
  if (!zhaoHost) {
    return;
  }
  zhaoHost.innerHTML = ZHAO_AI_QUICK[ZHAO_AI_STATE.mode]
    .map((zhaoQuestion) => `<button class="zhao_ai_chip" type="button" data-q="${zhaoEscape(zhaoQuestion)}">${zhaoEscape(zhaoQuestion)}</button>`)
    .join('');
}

/* ============================================================
   一、发送提问
   ============================================================ */
async function zhaoAiSend(zhaoText) {
  const zhaoMessage = String(zhaoText || '').trim();
  if (!zhaoMessage || ZHAO_AI_STATE.sending) {
    return;
  }
  const zhaoInput = document.getElementById('zhao_ai_input');
  const zhaoSendBtn = document.getElementById('zhao_ai_send');
  const zhaoMode = ZHAO_AI_STATE.mode;

  ZHAO_AI_STATE.sending = true;
  zhaoSendBtn.disabled = true;
  zhaoSendBtn.textContent = '思考中';
  zhaoInput.value = '';
  zhaoInput.style.height = 'auto';
  zhaoInput.disabled = true;

  zhaoAiAppend('user', zhaoAiFormat(zhaoMessage));
  const zhaoRemoveTyping = zhaoAiTyping();

  try {
    if (zhaoMode === 'chat') {
      const zhaoPayload = {
        message: zhaoMessage,
        history: ZHAO_AI_STATE.history.chat.slice(-6),
        modelId: ZHAO_AI_STATE.modelId
      };
      console.log('[AI 发送] POST /api/chat/ai 请求体：', JSON.stringify(zhaoPayload, null, 2));
      const zhaoData = await zhaoApi.chat.ask(zhaoPayload);
      console.log('[AI 接收] POST /api/chat/ai 响应体：', JSON.stringify(zhaoData, null, 2));

      zhaoRemoveTyping();
      const zhaoSource = zhaoData.source === 'llm'
        ? `大模型生成 · ${zhaoData.model}${zhaoData.cached ? ' · 命中缓存' : ''}`
        : '站内检索问答 · 未调用大模型';
      zhaoAiAppend('assistant', zhaoAiFormat(zhaoData.reply), zhaoSource);
      if (zhaoData.notice) {
        console.warn('[AI 提示]', zhaoData.notice);
      }
      ZHAO_AI_STATE.history.chat.push({ role: 'user', content: zhaoMessage }, { role: 'assistant', content: zhaoData.reply });
    } else {
      const zhaoPayload = {
        question: zhaoMessage,
        history: ZHAO_AI_STATE.history.kb.slice(-4),
        modelId: ZHAO_AI_STATE.modelId,
        topK: 3
      };
      console.log('[AI 发送] POST /api/kb/ask 请求体：', JSON.stringify(zhaoPayload, null, 2));
      const zhaoData = await zhaoApi.kb.ask(zhaoPayload);
      console.log('[AI 接收] POST /api/kb/ask 响应体：', JSON.stringify(zhaoData, null, 2));

      zhaoRemoveTyping();
      const zhaoHits = zhaoData.hits || [];
      const zhaoSource = zhaoData.source === 'llm'
        ? `知识库检索 ${zhaoHits.length} 段 + ${zhaoData.model}${zhaoData.cached ? ' · 命中缓存' : ''}`
        : `知识库检索 ${zhaoHits.length} 段 · 未调用大模型`;
      zhaoAiAppend('assistant', zhaoAiFormat(zhaoData.answer), zhaoSource, zhaoAiHits(zhaoHits));
      if (zhaoData.notice) {
        console.warn('[AI 提示]', zhaoData.notice);
      }
      ZHAO_AI_STATE.history.kb.push({ role: 'user', content: zhaoMessage }, { role: 'assistant', content: zhaoData.answer });
    }
  } catch (zhaoError) {
    zhaoRemoveTyping();
    console.error('[AI 错误]', zhaoError);
    zhaoAiAppend('assistant', zhaoAiFormat(`请求失败：${zhaoError.message}。请确认后端服务已启动（node backend/server.js）。`), '请求异常');
  } finally {
    ZHAO_AI_STATE.sending = false;
    zhaoSendBtn.disabled = false;
    zhaoSendBtn.textContent = '发送';
    zhaoInput.disabled = false;
    zhaoInput.focus();
    zhaoAiScroll();
  }
}

/* ============================================================
   二、模型列表
   ============================================================ */
async function zhaoAiLoadModels() {
  const zhaoSelect = document.getElementById('zhao_ai_model');
  try {
    const zhaoData = await zhaoApi.chat.models();
    console.log('[AI 模型] GET /api/chat/models 响应体：', JSON.stringify(zhaoData, null, 2));
    ZHAO_AI_STATE.models = zhaoData.list || [];
    ZHAO_AI_STATE.modelId = zhaoData.default || (ZHAO_AI_STATE.models[0] ? ZHAO_AI_STATE.models[0].id : '');

    if (zhaoSelect) {
      zhaoSelect.innerHTML = ZHAO_AI_STATE.models.length
        ? ZHAO_AI_STATE.models
          .map((zhaoModel) => `<option value="${zhaoModel.id}"${zhaoModel.available ? '' : ' disabled'}>${zhaoEscape(zhaoModel.label)}${zhaoModel.available ? '' : '（未配置密钥）'}</option>`)
          .join('')
        : '<option value="">未配置模型</option>';
      zhaoSelect.value = ZHAO_AI_STATE.modelId;
    }
    const zhaoAvailable = ZHAO_AI_STATE.models.filter((zhaoModel) => zhaoModel.available).length;
    zhaoAiRefreshStatus(`已连接后端 · ${zhaoAvailable} 个可用模型`);
  } catch (zhaoError) {
    console.error('[AI 模型] 加载失败：', zhaoError);
    if (zhaoSelect) {
      zhaoSelect.innerHTML = '<option value="">后端未连接</option>';
    }
    zhaoAiRefreshStatus('后端服务未启动，当前为离线状态');
  }
}

/* ============================================================
   三、知识库
   ============================================================ */

/** 文件大小格式化 */
function zhaoAiSize(zhaoBytes) {
  const zhaoValue = Number(zhaoBytes) || 0;
  if (zhaoValue >= 1024 * 1024) {
    return `${(zhaoValue / 1024 / 1024).toFixed(1)} MB`;
  }
  if (zhaoValue >= 1024) {
    return `${(zhaoValue / 1024).toFixed(1)} KB`;
  }
  return `${zhaoValue} B`;
}

/** 渲染知识库文件列表 */
function zhaoAiRenderKb(zhaoData) {
  const zhaoList = document.getElementById('zhao_kb_files');
  const zhaoSummary = document.getElementById('zhao_kb_summary');
  const zhaoBanner = document.getElementById('zhao_ai_banner_kb');
  if (!zhaoList) {
    return;
  }
  const zhaoFiles = (zhaoData && zhaoData.list) || [];
  const zhaoChunkTotal = zhaoData ? zhaoData.chunkTotal : 0;

  if (zhaoSummary) {
    zhaoSummary.textContent = `${zhaoFiles.length} 个文件 / ${zhaoChunkTotal} 段`;
  }
  if (zhaoBanner) {
    zhaoBanner.textContent = `${zhaoFiles.length} 个文件 / ${zhaoChunkTotal} 段`;
  }

  if (!zhaoFiles.length) {
    zhaoList.innerHTML = '<li class="zhao_kb_empty">知识库暂时没有文件，上传一个 docx / pptx / txt / md 试试</li>';
    return;
  }

  zhaoList.innerHTML = zhaoFiles
    .map((zhaoFile) => `<li class="zhao_kb_file">
      <span class="zhao_kb_type">${zhaoEscape(String(zhaoFile.file_type).toUpperCase())}</span>
      <div class="zhao_kb_file_main">
        <b title="${zhaoEscape(zhaoFile.file_name)}">${zhaoEscape(zhaoFile.file_name)}</b>
        <span>${zhaoFile.char_count} 字 · ${zhaoFile.chunk_count} 段 · ${zhaoEscape(String(zhaoFile.created_at).slice(5, 16))}${zhaoFile.source === 'preset' ? ' · 预置' : ''}</span>
      </div>
      <button class="zhao_kb_del" type="button" data-id="${zhaoFile.file_id}" data-name="${zhaoEscape(zhaoFile.file_name)}" title="从知识库删除">×</button>
    </li>`)
    .join('');
}

/** 加载知识库列表 */
async function zhaoAiLoadKb() {
  try {
    const zhaoData = await zhaoApi.kb.list();
    console.log('[知识库] GET /api/kb/list 响应体：', JSON.stringify(zhaoData, null, 2));
    zhaoAiRenderKb(zhaoData);
  } catch (zhaoError) {
    console.error('[知识库] 列表加载失败：', zhaoError);
    const zhaoList = document.getElementById('zhao_kb_files');
    if (zhaoList) {
      zhaoList.innerHTML = '<li class="zhao_kb_empty">知识库加载失败，请确认后端服务已启动</li>';
    }
  }
}

/** 读取文件为 Base64（去掉 dataURL 前缀） */
function zhaoAiReadBase64(zhaoFile) {
  return new Promise((zhaoResolve, zhaoReject) => {
    const zhaoReader = new FileReader();
    zhaoReader.onload = () => {
      const zhaoResult = String(zhaoReader.result || '');
      const zhaoIndex = zhaoResult.indexOf(',');
      zhaoResolve(zhaoIndex === -1 ? '' : zhaoResult.slice(zhaoIndex + 1));
    };
    zhaoReader.onerror = () => zhaoReject(new Error('读取文件失败'));
    zhaoReader.readAsDataURL(zhaoFile);
  });
}

/** 上传选中的文件（逐个解析入库） */
async function zhaoAiUploadFiles(zhaoFileList) {
  const zhaoFiles = Array.from(zhaoFileList || []);
  if (!zhaoFiles.length) {
    return;
  }
  const zhaoProgress = document.getElementById('zhao_kb_progress');
  const zhaoDrop = document.getElementById('zhao_kb_drop');
  zhaoDrop.classList.add('is_loading');

  let zhaoDone = 0;
  for (const zhaoFile of zhaoFiles) {
    zhaoDone += 1;
    if (zhaoProgress) {
      zhaoProgress.textContent = `正在解析 ${zhaoDone}/${zhaoFiles.length}：${zhaoFile.name}`;
    }
    if (zhaoFile.size > 5 * 1024 * 1024) {
      zhaoToast(`${zhaoFile.name} 超过 5MB，已跳过`, 'error');
      continue;
    }
    try {
      const zhaoBase64 = await zhaoAiReadBase64(zhaoFile);
      const zhaoPayload = { name: zhaoFile.name, content: zhaoBase64 };
      console.log(`[知识库上传] POST /api/kb/upload 文件=${zhaoFile.name} 大小=${zhaoFile.size} 字节（Base64 已省略）`);
      const zhaoData = await zhaoApi.kb.upload(zhaoPayload);
      console.log('[知识库上传] 响应体：', JSON.stringify(zhaoData, null, 2));
      zhaoToast(`${zhaoFile.name} 已入库（${zhaoData.file.chunk_count} 段）`);
    } catch (zhaoError) {
      console.error('[知识库上传] 失败：', zhaoError);
      zhaoToast(`${zhaoFile.name} 上传失败：${zhaoError.message}`, 'error');
    }
  }

  zhaoDrop.classList.remove('is_loading');
  if (zhaoProgress) {
    zhaoProgress.textContent = zhaoFiles.length ? `已处理 ${zhaoFiles.length} 个文件` : '';
  }
  await zhaoAiLoadKb();
}

/** 删除知识库文件 */
async function zhaoAiDeleteKb(zhaoFileId, zhaoFileName) {
  if (!window.confirm(`确定从知识库中删除《${zhaoFileName}》吗？删除后其片段将无法被检索。`)) {
    return;
  }
  try {
    const zhaoData = await zhaoApi.kb.remove(zhaoFileId);
    console.log('[知识库删除] DELETE /api/kb/file/' + zhaoFileId + ' 响应体：', JSON.stringify(zhaoData, null, 2));
    zhaoToast('已从知识库移除');
    await zhaoAiLoadKb();
  } catch (zhaoError) {
    console.error('[知识库删除] 失败：', zhaoError);
    if (zhaoError.code !== 401) {
      zhaoToast(`删除失败：${zhaoError.message}`, 'error');
    }
  }
}

/* ============================================================
   四、初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhaoAiRenderQuick();
  zhaoAiLoadModels();
  zhaoAiLoadKb();

  const zhaoForm = document.getElementById('zhao_ai_form');
  const zhaoInput = document.getElementById('zhao_ai_input');
  const zhaoSelect = document.getElementById('zhao_ai_model');
  const zhaoDrop = document.getElementById('zhao_kb_drop');
  const zhaoFileInput = document.getElementById('zhao_kb_file');
  const zhaoTabs = document.getElementById('zhao_ai_tabs');
  const zhaoBody = document.getElementById('zhao_ai_body');
  const zhaoList = document.getElementById('zhao_kb_files');

  // 发送
  zhaoForm.addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    zhaoAiSend(zhaoInput.value);
  });

  // 输入框：Enter 发送，Shift + Enter 换行；自适应高度
  zhaoInput.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Enter' && !zhaoEvent.shiftKey) {
      zhaoEvent.preventDefault();
      zhaoForm.requestSubmit();
    }
  });
  zhaoInput.addEventListener('input', () => {
    zhaoInput.style.height = 'auto';
    zhaoInput.style.height = `${Math.min(zhaoInput.scrollHeight, 120)}px`;
  });

  // 快捷提问
  zhaoBody.addEventListener('click', (zhaoEvent) => {
    const zhaoChip = zhaoEvent.target.closest('[data-q]');
    if (zhaoChip) {
      zhaoAiSend(zhaoChip.dataset.q);
    }
  });

  // 模式切换
  zhaoTabs.addEventListener('click', (zhaoEvent) => {
    const zhaoTab = zhaoEvent.target.closest('[data-mode]');
    if (!zhaoTab) {
      return;
    }
    ZHAO_AI_STATE.mode = zhaoTab.dataset.mode;
    zhaoTabs.querySelectorAll('.zhao_ai_tab').forEach((zhaoNode) => {
      zhaoNode.classList.toggle('is_active', zhaoNode === zhaoTab);
    });
    document.getElementById('zhao_ai_mode_tip').textContent = ZHAO_AI_MODE_TIP[ZHAO_AI_STATE.mode];
    zhaoInput.placeholder = ZHAO_AI_STATE.mode === 'kb'
      ? '问知识库里出现过的内容，例如：知识库支持哪些文件格式？'
      : '输入问题，Enter 发送，Shift + Enter 换行';
    zhaoAiRenderQuick();
  });

  // 模型切换
  zhaoSelect.addEventListener('change', () => {
    ZHAO_AI_STATE.modelId = zhaoSelect.value;
    console.log('[AI 模型] 已切换为：', JSON.stringify(ZHAO_AI_STATE.models.find((item) => item.id === ZHAO_AI_STATE.modelId)));
    zhaoToast(`已切换模型：${zhaoAiModelLabel()}`);
    zhaoAiRefreshStatus('已连接后端');
  });

  // 知识库上传：点击选择 + 拖拽
  zhaoFileInput.addEventListener('change', async () => {
    await zhaoAiUploadFiles(zhaoFileInput.files);
    zhaoFileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach((zhaoName) => {
    zhaoDrop.addEventListener(zhaoName, (zhaoEvent) => {
      zhaoEvent.preventDefault();
      zhaoDrop.classList.add('is_drag');
    });
  });
  ['dragleave', 'drop'].forEach((zhaoName) => {
    zhaoDrop.addEventListener(zhaoName, (zhaoEvent) => {
      zhaoEvent.preventDefault();
      zhaoDrop.classList.remove('is_drag');
    });
  });
  zhaoDrop.addEventListener('drop', async (zhaoEvent) => {
    if (zhaoEvent.dataTransfer && zhaoEvent.dataTransfer.files.length) {
      await zhaoAiUploadFiles(zhaoEvent.dataTransfer.files);
    }
  });

  // 知识库删除
  zhaoList.addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('.zhao_kb_del');
    if (zhaoButton) {
      zhaoAiDeleteKb(zhaoButton.dataset.id, zhaoButton.dataset.name);
    }
  });
});
