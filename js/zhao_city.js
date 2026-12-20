/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_city.js
 * 创建时间：2026-12-18  最后修改：2026-12-20
 * 大模型：Kimi-K3.1-Pro
 * 说明：同城频道活动数据、热门轮播、分类筛选、城市切换与搜索
 */

const zhaoCityState = { hotPage: 0, hotSize: 5, filters: {} };

const ZHAO_CITY_COVERS = Array.from({ length: 7 }, (unused, zhaoIndex) => `images/city/event-ct-${String(zhaoIndex + 1).padStart(2, '0')}.jpg`);

const ZHAO_CITY_HOT = [
  '辽阳大剧院开幕六周年演出季·开幕音乐会',
  '辽阳大剧院开幕六周年演出季·冬季恋歌',
  '辽阳大剧院开幕六周年演出季·爱乐之城',
  '老舍经典名著改编《四世同堂》',
  '“一起向未来”莫斯科经典交响音乐会',
  '辽阳大剧院新春惠民演出'
].map((zhaoTitle, zhaoIndex) => ({
  title: zhaoTitle,
  cover: `images/city/liaoyang-hot-ct-${String((zhaoIndex % 5) + 1).padStart(2, '0')}.jpg`,
  date: `12月${zhaoIndex + 18}日 19:00`,
  venue: zhaoIndex % 2 ? '辽阳文化宫' : '辽阳大剧院'
}));

const ZHAO_CITY_SECTION_CONFIG = [
  { key: 'drama', title: '戏剧', tabs: ['最热', '话剧', '音乐剧', '舞剧', '歌剧', '戏曲', '其他'], titles: ['老舍经典名著改编《四世同堂》', '辽阳大剧院开幕六周年演出季特别专场', '话剧《茶馆》辽阳站', '音乐剧《剧院魅影》精选之夜', '舞剧《只此青绿》城市巡演', '传统戏曲《牡丹亭》专场'] },
  { key: 'comedy', title: '喜剧', tabs: ['最热', '脱口秀', '相声'], titles: ['脱口秀精品拼盘秀·主咖经扬', '波波笑剧场周末喜剧夜', '沈阳相声大会', '即兴喜剧开放现场', '单口喜剧开放麦', '铁西莎梦大舞台二人转'] },
  { key: 'exhibition', title: '展览', tabs: ['最热', '当代艺术', '摄影', '光影'], titles: ['故宫文物冬季特展', '当代艺术邀请展', '城市记忆摄影展', '青年油画作品展', '沉浸光影艺术展', '青年设计师联展'] },
  { key: 'music', title: '音乐', tabs: ['最热', '小型现场', '音乐会', '音乐节'], titles: ['怪兽爵士乐团奇妙夜', '暖风音乐会', '岁月鎏金主题音乐会', '新年交响音乐会', 'Livehouse独立乐队现场', '校园原创音乐季'] },
  { key: 'family', title: '亲子', tabs: ['最热', '儿童剧', '科学', '手工'], titles: ['亲子科学实验秀', '儿童剧《冰雪奇缘》', '自然博物馆探索日', '亲子手作工作坊', '家庭音乐启蒙课', '冰雪世界亲子日'] },
  { key: 'film', title: '电影', tabs: ['最热', '主题放映', '影展', '影院活动'], titles: ['《爱乐之城》新年放映', '冬季主题放映会', '华语青年影像展', '影院主创见面活动', '纪录电影周末专场', '经典修复电影展映'] },
  { key: 'gather', title: '聚会', tabs: ['最热', '生活', '集市', '摄影', '外语', '桌游', '交友', '美食'], titles: ['周末生活集市', '城市摄影漫步', '英语外语角', '桌游同好聚会', '冬日美食分享会', '青年交友派对'] },
  { key: 'lecture', title: '讲座', tabs: ['最热', '发布会', '见面会', '分享会', '沙龙'], titles: ['新书《城市之间》发布', '作家见面会', '城市文化沙龙', '人工智能科普讲座', '阅读方法分享会', '青年创业交流'] },
  { key: 'other', title: '其他', tabs: ['最热', '赛事', '课程', '旅行', '公益', '运动'], titles: ['城市冬季马拉松', '公益旧物交换', '周边古镇旅行', '咖啡体验课程', '足球友谊赛', '城市骑行活动'] }
];

const ZHAO_CITY_SECTIONS = ZHAO_CITY_SECTION_CONFIG.map((zhaoSection, zhaoSectionIndex) => ({
  ...zhaoSection,
  events: zhaoSection.titles.map((zhaoTitle, zhaoIndex) => ({
    title: zhaoTitle,
    cover: zhaoSection.key === 'drama' && zhaoIndex === 0 ? 'images/city/liaoyang-hot-ct-04.jpg' : (zhaoSection.key === 'comedy' && zhaoIndex === 0 ? 'images/city/liaoyang-ticket-ct-02.jpg' : ZHAO_CITY_COVERS[(zhaoIndex + zhaoSectionIndex) % ZHAO_CITY_COVERS.length]),
    date: zhaoIndex % 2 ? `12月${20 + zhaoIndex}日 20:00` : `12月${18 + zhaoIndex}日至1月30日`,
    venue: ['辽阳大剧院', '辽阳文化宫', '辽阳博物馆', '辽阳喜剧剧场'][zhaoIndex % 4],
    follows: zhaoIndex * 13 + zhaoSectionIndex * 7,
    subtype: zhaoSection.tabs[(zhaoIndex % (zhaoSection.tabs.length - 1)) + 1]
  }))
}));

const ZHAO_CITY_TICKETS = [
  { title: '辽阳·缘梦星游戏动漫展8.0', date: '2027年02月11日 10:00-17:00', venue: '辽阳大剧院', price: '45.00', cover: 'images/city/liaoyang-ticket-ct-01.jpg' },
  { title: '【辽阳】0108《问透的心动》闫宁互动专场巡演辽阳站', date: '2027年01月08日 19:30-21:00', venue: '辽阳喜剧剧场', price: '68.00', cover: 'images/city/liaoyang-ticket-ct-02.jpg' },
  { title: '老舍经典名著改编《四世同堂》', date: '2027年01月15日 19:00-21:00', venue: '辽阳大剧院', price: '50.00', cover: 'images/city/liaoyang-ticket-ct-03.jpg' },
  { title: '辽阳大剧院开幕六周年演出季“爱乐之城”浪漫爱情烛光音乐会', date: '12月26日 19:00-21:00', venue: '辽阳大剧院', price: '66.00', cover: 'images/city/liaoyang-ticket-ct-04.jpg' },
  { title: '辽阳大剧院开幕六周年演出季·耳畔经典·岁月回响演唱会', date: '12月19日 19:00-21:00', venue: '辽阳大剧院', price: '50.00', cover: 'images/city/liaoyang-ticket-ct-05.jpg' },
  { title: '辽阳大剧院2027春节惠民系列演出《梁祝·化蝶·千年之恋》', date: '2027年02月12日 19:00-21:00', venue: '辽阳大剧院', price: '60.00', cover: 'images/city/liaoyang-ticket-ct-06.jpg' }
];

function zhaoCityKeyword() {
  return (new URLSearchParams(window.location.search).get('kw') || '').trim().toLowerCase();
}

function zhaoCityMatches(zhaoItem) {
  const zhaoKeyword = zhaoCityKeyword();
  return !zhaoKeyword || `${zhaoItem.title}${zhaoItem.venue || ''}`.toLowerCase().includes(zhaoKeyword);
}

function zhaoCityLink(zhaoTitle) {
  return `city.html?kw=${encodeURIComponent(zhaoTitle)}#zhao_city_results`;
}

function zhaoRenderCityHot() {
  const zhaoList = ZHAO_CITY_HOT.filter(zhaoCityMatches);
  const zhaoPages = Math.max(1, Math.ceil(zhaoList.length / zhaoCityState.hotSize));
  zhaoCityState.hotPage = Math.min(zhaoCityState.hotPage, zhaoPages - 1);
  const zhaoStart = zhaoCityState.hotPage * zhaoCityState.hotSize;
  const zhaoPageItems = zhaoList.slice(zhaoStart, zhaoStart + zhaoCityState.hotSize);
  document.getElementById('zhao_city_hot_grid').innerHTML = zhaoPageItems.length
    ? zhaoPageItems.map((zhaoItem) => `
      <a class="zhao_city_hot_card" href="${zhaoCityLink(zhaoItem.title)}">
        <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}">
        <h3>${zhaoEscape(zhaoItem.title)}</h3>
      </a>`).join('')
    : '<div class="zhao_empty">没有匹配的热门活动</div>';
  document.getElementById('zhao_city_hot_page').textContent = `${zhaoCityState.hotPage + 1}/${zhaoPages}`;
}

function zhaoCityEventHtml(zhaoItem) {
  return `
    <article class="zhao_city_event_item">
      <a class="zhao_city_event_poster" href="${zhaoCityLink(zhaoItem.title)}"><img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy"></a>
      <div class="zhao_city_event_info">
        <a class="zhao_city_event_title" href="${zhaoCityLink(zhaoItem.title)}">${zhaoEscape(zhaoItem.title)}</a>
        <time>${zhaoItem.date}</time>
        <p>${zhaoItem.venue}</p>
        <span>${zhaoItem.follows}人关注</span>
      </div>
    </article>`;
}

function zhaoRenderCitySections() {
  document.getElementById('zhao_city_results').innerHTML = ZHAO_CITY_SECTIONS.map((zhaoSection) => {
    const zhaoActive = zhaoCityState.filters[zhaoSection.key] || '最热';
    const zhaoEvents = zhaoSection.events.filter((zhaoItem) => (zhaoActive === '最热' || zhaoItem.subtype === zhaoActive) && zhaoCityMatches(zhaoItem));
    return `
      <section class="zhao_city_event_section" id="zhao_city_section_${zhaoSection.key}" data-city-section="${zhaoSection.key}">
        <div class="zhao_city_section_head"><h2>${zhaoSection.title}</h2><div class="zhao_city_event_tabs">
          ${zhaoSection.tabs.map((zhaoTab) => `<button class="${zhaoTab === zhaoActive ? 'is_active' : ''}" type="button" data-city-tab="${zhaoTab}">${zhaoTab}</button>`).join('')}
        </div><a href="#zhao_city_section_${zhaoSection.key}">更多»</a></div>
        <div class="zhao_city_event_list">
          ${zhaoEvents.length ? zhaoEvents.map(zhaoCityEventHtml).join('') : '<div class="zhao_empty">该分类暂无匹配活动</div>'}
        </div>
      </section>`;
  }).join('');
}

function zhaoRenderCityTickets() {
  const zhaoList = ZHAO_CITY_TICKETS.filter(zhaoCityMatches);
  const zhaoHost = document.getElementById('zhao_city_ticket_list');
  if (!zhaoHost) {
    return;
  }
  const zhaoItemHtml = (zhaoItem) => `
      <a class="zhao_city_ticket_item" href="${zhaoCityLink(zhaoItem.title)}">
        <img src="${zhaoItem.cover}" alt="${zhaoEscape(zhaoItem.title)}" loading="lazy">
        <span class="zhao_city_ticket_info"><b>${zhaoEscape(zhaoItem.title)}</b><span>${zhaoItem.venue}</span><time>${zhaoItem.date}</time><strong>¥ ${zhaoItem.price}</strong></span>
      </a>`;
  zhaoHost.classList.remove('is_static');
  // 列表做上下无缝滚动：内容复制一份，动画位移 50% 后回到起点
  zhaoHost.innerHTML = zhaoList.length
    ? `<div class="zhao_city_ticket_track">
        <div class="zhao_city_ticket_group">${zhaoList.map(zhaoItemHtml).join('')}</div>
        <div class="zhao_city_ticket_group" aria-hidden="true">${zhaoList.map(zhaoItemHtml).join('')}</div>
      </div>`
    : '<div class="zhao_empty">没有匹配的售票活动</div>';
  const zhaoGroup = zhaoHost.querySelector('.zhao_city_ticket_group');
  if (zhaoGroup && zhaoGroup.offsetHeight <= zhaoHost.clientHeight) {
    zhaoHost.classList.add('is_static');
  }
}

function zhaoRenderCityAll() {
  zhaoRenderCityHot();
  zhaoRenderCitySections();
  zhaoRenderCityTickets();
}

document.addEventListener('DOMContentLoaded', () => {
  if (ZHAO_PAGE !== 'city') {
    return;
  }
  zhaoRenderCityAll();
  document.getElementById('zhao_city_hot_prev').addEventListener('click', () => {
    zhaoCityState.hotPage = Math.max(0, zhaoCityState.hotPage - 1);
    zhaoRenderCityHot();
  });
  document.getElementById('zhao_city_hot_next').addEventListener('click', () => {
    const zhaoCount = ZHAO_CITY_HOT.filter(zhaoCityMatches).length;
    const zhaoPages = Math.max(1, Math.ceil(zhaoCount / zhaoCityState.hotSize));
    zhaoCityState.hotPage = (zhaoCityState.hotPage + 1) % zhaoPages;
    zhaoRenderCityHot();
  });
  document.getElementById('zhao_city_results').addEventListener('click', (zhaoEvent) => {
    const zhaoButton = zhaoEvent.target.closest('[data-city-tab]');
    if (!zhaoButton) {
      return;
    }
    const zhaoSection = zhaoButton.closest('[data-city-section]');
    zhaoCityState.filters[zhaoSection.dataset.citySection] = zhaoButton.dataset.cityTab;
    zhaoRenderCitySections();
    document.getElementById(zhaoSection.id).scrollIntoView({ block: 'start' });
  });
  const zhaoCitySelect = document.getElementById('zhao_city_select');
  if (zhaoCitySelect) {
    zhaoCitySelect.addEventListener('change', () => zhaoToast(`已切换到${zhaoCitySelect.value}，活动内容为课程演示`));
  }
});
