/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_admin_dashboard.js（后台仪表盘脚本）
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：仪表盘页面逻辑。职责：
 *       1. 校验登录态与管理员身份，渲染后台框架
 *       2. 调用 /api/admin/stat/overview 获取真实统计数据
 *       3. 用本地 ECharts 渲染「近 7 天新增」「电影类型分布」「评分区间」三个图表
 *       4. 统计数字滚动动画与窗口尺寸变化时图表自适应
 */

const zhaoDashboardCharts = { recent: null, genre: null, rating: null };

/** 数字滚动动画 */
function zhaoDashboardCountUp(zhaoId, zhaoValue) {
  const zhaoEl = document.getElementById(zhaoId);
  if (!zhaoEl) {
    return;
  }
  const zhaoTarget = Number(zhaoValue) || 0;
  const zhaoStart = performance.now();
  const zhaoDuration = 800;
  const zhaoTick = (zhaoNow) => {
    const zhaoProgress = Math.min(1, (zhaoNow - zhaoStart) / zhaoDuration);
    const zhaoEased = 1 - (1 - zhaoProgress) ** 3;
    zhaoEl.textContent = String(Math.round(zhaoTarget * zhaoEased));
    if (zhaoProgress < 1) {
      requestAnimationFrame(zhaoTick);
    }
  };
  requestAnimationFrame(zhaoTick);
}

/** 获取（或初始化）图表实例 */
function zhaoDashboardChart(zhaoKey, zhaoDomId) {
  if (typeof echarts === 'undefined') {
    return null;
  }
  const zhaoDom = document.getElementById(zhaoDomId);
  if (!zhaoDom) {
    return null;
  }
  if (!zhaoDashboardCharts[zhaoKey]) {
    zhaoDashboardCharts[zhaoKey] = echarts.init(zhaoDom);
  }
  return zhaoDashboardCharts[zhaoKey];
}

/** 图表无数据时的占位提示 */
function zhaoDashboardChartEmpty(zhaoDomId, zhaoText) {
  const zhaoDom = document.getElementById(zhaoDomId);
  if (zhaoDom) {
    zhaoDom.innerHTML = `<div class="zhao_empty">${zhaoEscape(zhaoText)}</div>`;
  }
}

/** 近 7 天新增：堆叠柱状图 + 合计折线 */
function zhaoDashboardRenderRecent(zhaoList) {
  const zhaoRows = Array.isArray(zhaoList) ? zhaoList : [];
  if (!zhaoRows.length) {
    zhaoDashboardChartEmpty('zhao_chart_recent', '暂无新增内容数据');
    return;
  }
  const zhaoChart = zhaoDashboardChart('recent', 'zhao_chart_recent');
  if (!zhaoChart) {
    return;
  }
  zhaoChart.setOption({
    color: ['#2f9e44', '#74c0fc', '#f59f00'],
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { bottom: 0, itemWidth: 9, itemHeight: 9, textStyle: { color: '#6d8073', fontSize: 11 } },
    grid: { left: 6, right: 16, top: 18, bottom: 36, containLabel: true },
    xAxis: {
      type: 'category',
      data: zhaoRows.map((zhaoRow) => zhaoRow.date),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4ebe5' } },
      axisLabel: { color: '#8b9b90', fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#eff3f0' } },
      axisLabel: { color: '#8b9b90', fontSize: 11 }
    },
    series: [
      {
        name: '电影',
        type: 'bar',
        stack: '新增',
        barWidth: 15,
        data: zhaoRows.map((zhaoRow) => zhaoRow.movie),
        itemStyle: { borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '图书',
        type: 'bar',
        stack: '新增',
        barWidth: 15,
        data: zhaoRows.map((zhaoRow) => zhaoRow.book),
        itemStyle: { borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '合计',
        type: 'line',
        smooth: true,
        symbolSize: 7,
        data: zhaoRows.map((zhaoRow) => zhaoRow.total),
        lineStyle: { width: 2.5 },
        areaStyle: { opacity: 0.07 }
      }
    ]
  });
}

/** 电影类型分布：环形饼图 */
function zhaoDashboardRenderGenre(zhaoList) {
  const zhaoRows = Array.isArray(zhaoList) ? zhaoList : [];
  if (!zhaoRows.length) {
    zhaoDashboardChartEmpty('zhao_chart_genre', '暂无电影类型数据');
    return;
  }
  const zhaoChart = zhaoDashboardChart('genre', 'zhao_chart_genre');
  if (!zhaoChart) {
    return;
  }
  zhaoChart.setOption({
    color: ['#2f9e44', '#52b788', '#74c0fc', '#f59f00', '#7048e8', '#e64545', '#20c997', '#adb5bd'],
    tooltip: { trigger: 'item', formatter: '{b}<br/>数量：{c} 部（{d}%）' },
    legend: {
      type: 'scroll',
      bottom: 0,
      itemWidth: 9,
      itemHeight: 9,
      textStyle: { color: '#6d8073', fontSize: 11 }
    },
    series: [
      {
        name: '电影类型',
        type: 'pie',
        radius: ['46%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { scaleSize: 6 },
        data: zhaoRows.map((zhaoRow) => ({ name: zhaoRow.name, value: zhaoRow.count }))
      }
    ]
  });
}

/** 评分区间分布：横向条形图 */
function zhaoDashboardRenderRating(zhaoList) {
  const zhaoRows = Array.isArray(zhaoList) ? zhaoList : [];
  if (!zhaoRows.length) {
    zhaoDashboardChartEmpty('zhao_chart_rating', '暂无评分数据');
    return;
  }
  const zhaoChart = zhaoDashboardChart('rating', 'zhao_chart_rating');
  if (!zhaoChart) {
    return;
  }
  zhaoChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, formatter: '{b}<br/>数量：{c} 部' },
    grid: { left: 6, right: 42, top: 12, bottom: 8, containLabel: true },
    xAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#eff3f0' } },
      axisLabel: { color: '#8b9b90', fontSize: 11 }
    },
    yAxis: {
      type: 'category',
      data: zhaoRows.map((zhaoRow) => zhaoRow.name),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4ebe5' } },
      axisLabel: { color: '#6d8073', fontSize: 11 }
    },
    series: [
      {
        type: 'bar',
        barWidth: 16,
        data: zhaoRows.map((zhaoRow) => zhaoRow.count),
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#8bdba1' },
            { offset: 1, color: '#2f9e44' }
          ])
        },
        label: { show: true, position: 'right', color: '#4a5c50', fontSize: 11 }
      }
    ]
  });
}

/** 加载统计数据 */
async function zhaoDashboardLoad() {
  const zhaoBtn = document.getElementById('zhao_dashboard_refresh');
  zhaoBtn.disabled = true;
  zhaoBtn.textContent = '加载中…';
  try {
    const zhaoData = await zhaoRequest('/api/admin/stat/overview');
    const zhaoSummary = zhaoData.summary || {};
    zhaoDashboardCountUp('zhao_stat_movie', zhaoSummary.movieCount);
    zhaoDashboardCountUp('zhao_stat_book', zhaoSummary.bookCount);
    zhaoDashboardCountUp('zhao_stat_user', zhaoSummary.userCount);
    zhaoDashboardCountUp('zhao_stat_review', zhaoSummary.reviewCount);
    zhaoDashboardCountUp('zhao_stat_favorite', zhaoSummary.favoriteCount);
    zhaoDashboardRenderRecent(zhaoData.recent7);
    zhaoDashboardRenderGenre(zhaoData.movieGenreDist);
    zhaoDashboardRenderRating(zhaoData.movieRatingDist);
  } catch (zhaoError) {
    if (zhaoError.code !== 401) {
      zhaoToast(zhaoError.message || '统计数据加载失败', 'error');
    }
  } finally {
    zhaoBtn.disabled = false;
    zhaoBtn.textContent = '刷新数据';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (!zhaoAdminGuard()) {
    return;
  }
  zhaoAdminRenderLayout();
  zhaoDashboardLoad();

  document.getElementById('zhao_dashboard_refresh').addEventListener('click', zhaoDashboardLoad);

  if (typeof echarts === 'undefined') {
    zhaoToast('本地 ECharts 加载失败，请检查 lib/echarts.min.js', 'error');
    return;
  }
  window.addEventListener('resize', zhaoAdminDebounce(() => {
    Object.values(zhaoDashboardCharts).forEach((zhaoChart) => {
      if (zhaoChart) {
        zhaoChart.resize();
      }
    });
  }, 200));
});
