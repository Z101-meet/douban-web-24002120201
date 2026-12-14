/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_about.js（关于页脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：关于页交互。职责：
 *       1. 统计数字进入视口后滚动增长
 *       2. 点击「咨询 AI 客服」直接展开全站悬浮客服面板
 */

const zhaoAboutState = { counted: false };

/** 统计数字滚动增长 */
function zhaoAboutCount() {
  if (zhaoAboutState.counted) {
    return;
  }
  zhaoAboutState.counted = true;
  document.querySelectorAll('[data-count]').forEach((zhaoEl) => {
    const zhaoTarget = Number(zhaoEl.dataset.count) || 0;
    const zhaoStart = performance.now();
    const zhaoTick = (zhaoNow) => {
      const zhaoProgress = Math.min(1, (zhaoNow - zhaoStart) / 900);
      const zhaoEased = 1 - (1 - zhaoProgress) ** 3;
      zhaoEl.textContent = String(Math.round(zhaoTarget * zhaoEased));
      if (zhaoProgress < 1) {
        requestAnimationFrame(zhaoTick);
      }
    };
    requestAnimationFrame(zhaoTick);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const zhaoStats = document.querySelector('.zhao_about_stats');
  if (zhaoStats && 'IntersectionObserver' in window) {
    const zhaoObserver = new IntersectionObserver((zhaoEntries) => {
      zhaoEntries.forEach((zhaoEntry) => {
        if (zhaoEntry.isIntersecting) {
          zhaoAboutCount();
          zhaoObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });
    zhaoObserver.observe(zhaoStats);
  } else {
    zhaoAboutCount();
  }

  const zhaoChatBtn = document.getElementById('zhao_about_chat');
  if (zhaoChatBtn) {
    zhaoChatBtn.addEventListener('click', () => {
      if (typeof zhaoToggleChat === 'function') {
        zhaoToggleChat(true);
      }
    });
  }
});
