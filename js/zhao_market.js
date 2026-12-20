/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_market.js
 * 创建时间：2026-12-18  最后修改：2026-12-18
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：豆瓣豆品频道脚本（Banner 轮播、商品网格、限时抢购倒计时、个人中心下拉）
 */
(function () {
  'use strict';

  const zhaoEl = (id) => document.getElementById(id);

  // ====== 主 Banner 7 张 ======
  const ZHAO_MK_BANNERS = [
    { img: 'images/market/banner-market-1.jpg', title: '2027 豆瓣电影日历', desc: '经典版 / 礼盒版可选', btn: '去看看' },
    { img: 'images/market/cat-banner-1.jpg', title: '豆猫来了', desc: '「文影闲居」光影悦读季', btn: '立即选购' },
    { img: 'images/market/cat-banner-2.jpg', title: '豆瓣阅读系列', desc: '一盏灯，一本书，一个夜晚', btn: '去看看' },
    { img: 'images/market/cat-banner-3.jpg', title: '豆味儿穿搭系列', desc: '轻氧休闲系列 · 限时 8 折', btn: '立即选购' },
    { img: 'images/market/cat-banner-4.jpg', title: '豆瓣收藏系列', desc: '徽章 · 老票根 · 明信片', btn: '去看看' },
    { img: 'images/market/prod-01.jpg', title: '风生水起年品礼盒', desc: '愿所到之处，皆有风生水起的好光景', btn: '立即选购' },
    { img: 'images/market/prod-07.jpg', title: '豆瓣读书周历 2027', desc: '翻开哲学周历，步入思想之门', btn: '去看看' }
  ];

  // ====== 商品库（16 件真实商品）======
  const ZHAO_MK_PRODUCTS = {
    giftBox: { id: 'p01', img: 'images/market/prod-01.jpg', title: '豆瓣豆品 风生水起年品礼盒2027', desc: '愿所到之处，皆有风生水起的好光景', price: 66, origin: 78, tag: '满159赠' },
    blanket: { id: 'p02', img: 'images/market/prod-02.jpg', title: 'little nook「今日已杀青」半边绒盖毯', desc: 'A类母婴级材质，约850g厚薄', price: 133.76, origin: 152, tag: '满159赠' },
    notebook: { id: 'p03', img: 'images/market/prod-03.jpg', title: '豆瓣豆品布面随身本', desc: '叔本华款 / 尼采款可选', price: 27.3, origin: 39, from: true },
    umbrella: { id: 'p04', img: 'images/market/prod-04.jpg', title: 'Littlenook【画1000只流浪猫计划】晴雨两用伞', desc: '遮阳防晒，UPF50+，晴雨两用，轻巧便携', price: 78, origin: 98, from: true },
    candle: { id: 'p05', img: 'images/market/prod-05.jpg', title: '豆瓣香氛蜡烛', desc: '无烛光不浪漫', price: 76.8, origin: 128, from: true, tag: '满300赠' },
    necklace: { id: 'p06', img: 'images/market/prod-06.jpg', title: '豆瓣戏剧项链', desc: '佩戴最小单位的舞台', price: 65, origin: 99 },
    calendar: { id: 'p07', img: 'images/market/prod-07.jpg', title: '豆瓣电影观影指南——2027 豆瓣电影日历', desc: '围绕Top250榜单为核心，每天推荐一部影视剧艺术作品', price: 75.6, origin: 108, from: true },
    planner: { id: 'p08', img: 'images/market/prod-08.jpg', title: '豆瓣原创M5活页手帐本 日记小本子耐用随身日程本', desc: 'Top250榜单+mini软尺+65张内页+软壳+彩色隔页+卡槽+绑带', price: 41.3, origin: 59 },
    stamps: { id: 'p09', img: 'images/market/prod-09.jpg', title: '豆瓣豆品 可拆卸六联光敏印章 迷你印章', desc: '四款印章，涵盖观影、阅读、心情、日常行动四方面', price: 19.6, origin: 28, from: true },
    weekly: { id: 'p10', img: 'images/market/prod-10.jpg', title: '豆瓣读书周历2027', desc: '翻开哲学周历，步入思想之门', price: 69.3, origin: 99 },
    magnet: { id: 'p11', img: 'images/market/prod-11.jpg', title: '豆猫「天堂电影院」放映日发光冰箱贴', desc: '可爱豆猫 Cosplay 6部电影经典海报', price: 34.3, origin: 49, from: true },
    firstFilm: { id: 'p12', img: 'images/market/cat-banner-4.jpg', title: '豆瓣豆品 X FIRST青年电影展 联名系列', desc: '把电影梦带在身上，也把每一次奔赴，留在格纹里', price: 69, from: true },
    strap: { id: 'p13', img: 'images/market/cat-banner-3.jpg', title: '豆瓣豆品极简通勤手机挂绳卡包pin包组合', desc: '含口袋小包、手机挂绳、手机垫片', price: 61.6, origin: 88 },
    hoodie: { id: 'p14', img: 'images/market/prod-12.jpg', title: '豆瓣艺术帽衫', desc: '打破艺术与时尚的边界', price: 110.6, origin: 158 },
    sweatshirt: { id: 'p15', img: 'images/market/prod-12.jpg', title: '豆瓣小组组学卫衣', desc: '遇见与你志趣相投的人', price: 83.3, origin: 119 },
    clips: { id: 'p16', img: 'images/market/prod-09.jpg', title: '豆瓣豆品X河童杂货店 阿加莎主题金属夹', desc: '阿加莎·克里斯蒂的传世名作大侦探波洛系列', price: 41.3, origin: 59, from: true }
  };

  // ====== 各区块商品配置 ======
  const ZHAO_MK_BLOCKS = {
    newGrid: ['giftBox', 'blanket', 'notebook'],
    flash: ['umbrella', 'candle', 'necklace'],
    hotGrid: ['calendar', 'planner', 'stamps', 'weekly'],
    classicGrid: ['weekly', 'calendar', 'magnet', 'planner'],
    homeGrid: ['giftBox', 'blanket', 'firstFilm', 'strap'],
    travelGrid: ['firstFilm', 'strap', 'hoodie', 'sweatshirt'],
    stationeryGrid: ['notebook', 'magnet', 'planner', 'clips']
  };

  // ====== 分类 Banner 4 张 ======
  const ZHAO_MK_CAT_BANNERS = [
    { img: 'images/market/cat-banner-1.jpg', title: '豆猫来了', desc: '「文影闲居」光影悦读季 · 文×影 套装特惠' },
    { img: 'images/market/cat-banner-2.jpg', title: '豆瓣阅读系列', desc: '一盏灯，一本书，一个安静的夜晚' },
    { img: 'images/market/cat-banner-3.jpg', title: '豆味儿穿搭系列', desc: '「轻氧休闲系列」限时特惠 · 立享 8 折' },
    { img: 'images/market/cat-banner-4.jpg', title: '豆瓣收藏系列', desc: '徽章 · 老票根 · 明信片，收藏每一次心动' }
  ];

  // ====== 用户测评 ======
  const ZHAO_MK_REVIEWS = [
    { img: 'images/market/prod-07.jpg', user: '海边的卡夫卡', text: '日历质感非常好，每天一部电影，拆开像开盲盒。摆在书桌上很有仪式感。', stars: 5 },
    { img: 'images/market/prod-10.jpg', user: '林中路', text: '周历的排版很清爽，每周一句哲学摘录，适合通勤路上翻。', stars: 5 },
    { img: 'images/market/prod-11.jpg', user: '豆猫铲屎官', text: '冰箱贴晚上会发光，猫猫造型太可爱了，已经集齐六款。', stars: 4 }
  ];

  // ====== 官方小组 ======
  const ZHAO_MK_GROUPS = [
    { title: '【晒单】2027 豆瓣电影日历到手，这一年有它陪我了', author: '阿树', replies: 128, time: '2小时前' },
    { title: '豆品小组新手指南：怎么用积分兑换优惠券？', author: '豆瓣豆品小组', replies: 356, time: '5小时前' },
    { title: '求推荐！送朋友生日礼物，预算100左右有什么好选择', author: '小满', replies: 92, time: '昨天' },
    { title: 'M5活页本改造分享：自制了电影主题内页', author: '纸上飞行', replies: 67, time: '昨天' },
    { title: '晒一晒我的豆猫冰箱贴收藏墙', author: '橘子汽水', replies: 203, time: '2天前' }
  ];

  // ====== 工具 ======
  function zhaoPriceHtml(p) {
    const cur = `<span class="zhao_mk_price_cur">¥${p.price}</span>`;
    const fromTxt = p.from ? '<span class="zhao_mk_price_from">起</span>' : '';
    const origin = p.origin ? `<span class="zhao_mk_price_origin">¥${p.origin}</span>` : '';
    return cur + fromTxt + origin;
  }

  // ====== 商品卡片 ======
  function zhaoProductCard(key) {
    const p = ZHAO_MK_PRODUCTS[key];
    if (!p) return '';
    return `
      <a class="zhao_mk_card" href="#">
        <div class="zhao_mk_card_cover">
          <img loading="lazy" src="${p.img}" alt="${p.title}">
          ${p.tag ? `<span class="zhao_mk_card_tag">${p.tag}</span>` : ''}
        </div>
        <div class="zhao_mk_card_body">
          <h3 class="zhao_mk_card_title">${p.title}</h3>
          <p class="zhao_mk_card_desc">${p.desc}</p>
          <div class="zhao_mk_card_price">${zhaoPriceHtml(p)}</div>
        </div>
      </a>`;
  }

  function zhaoRenderGrid(elId, keys) {
    const el = zhaoEl(elId);
    if (!el) return;
    el.innerHTML = keys.map(zhaoProductCard).join('');
  }

  // ====== ① 主 Banner ======
  let zhaoMkBanIdx = 0;
  function zhaoRenderBanner() {
    const track = zhaoEl('zhao_mk_ban_track');
    const dots = zhaoEl('zhao_mk_ban_dots');
    if (!track) return;
    track.innerHTML = ZHAO_MK_BANNERS.map((b, i) => `
      <div class="zhao_mk_slide${i === zhaoMkBanIdx ? ' is_active' : ''}">
        <img src="${b.img}" alt="${b.title}">
        <div class="zhao_mk_slide_mask"></div>
        <div class="zhao_mk_slide_cap">
          <h3>${b.title}</h3>
          <p>${b.desc}</p>
          <span class="zhao_mk_slide_btn">${b.btn} &gt;</span>
        </div>
      </div>
    `).join('');
    dots.innerHTML = ZHAO_MK_BANNERS.map((_, i) =>
      `<button type="button" class="zhao_mk_dot${i === zhaoMkBanIdx ? ' is_active' : ''}" data-i="${i}" aria-label="第${i + 1}张"></button>`
    ).join('');
  }

  function zhaoGoBan(idx) {
    zhaoMkBanIdx = (idx + ZHAO_MK_BANNERS.length) % ZHAO_MK_BANNERS.length;
    zhaoRenderBanner();
  }

  // ====== ② 限时抢购 ======
  function zhaoRenderFlash() {
    const box = zhaoEl('zhao_mk_flash_box');
    if (!box) return;
    const keys = ZHAO_MK_BLOCKS.flash;
    const big = ZHAO_MK_PRODUCTS[keys[0]];
    const side = keys.slice(1).map((k) => ZHAO_MK_PRODUCTS[k]);
    box.innerHTML = `
      <a class="zhao_mk_flash_big" href="#">
        <div class="zhao_mk_flash_big_cover">
          <img src="${big.img}" alt="${big.title}">
          <span class="zhao_mk_flash_badge">限时抢购</span>
        </div>
        <div class="zhao_mk_flash_big_body">
          <h3>${big.title}</h3>
          <p>${big.desc}</p>
          <div class="zhao_mk_flash_big_price">
            ${zhaoPriceHtml(big)}
            <button type="button" class="zhao_mk_flash_btn">马上抢</button>
          </div>
        </div>
      </a>
      <div class="zhao_mk_flash_side">
        ${side.map((p) => `
          <a class="zhao_mk_flash_item" href="#">
            <div class="zhao_mk_flash_item_cover"><img src="${p.img}" alt="${p.title}"></div>
            <div class="zhao_mk_flash_item_body">
              <h4>${p.title}</h4>
              <div class="zhao_mk_flash_item_price">${zhaoPriceHtml(p)}</div>
            </div>
            <button type="button" class="zhao_mk_flash_btn">马上抢</button>
          </a>
        `).join('')}
      </div>`;
  }

  // ====== ③ 倒计时 ======
  function zhaoInitCountdown() {
    const hEl = zhaoEl('zhao_mk_cd_h');
    const mEl = zhaoEl('zhao_mk_cd_m');
    const sEl = zhaoEl('zhao_mk_cd_s');
    if (!hEl) return;
    const end = Date.now() + 5 * 3600 * 1000 + 27 * 60 * 1000;
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      let left = Math.max(0, end - Date.now());
      const h = Math.floor(left / 3600000);
      const m = Math.floor((left % 3600000) / 60000);
      const s = Math.floor((left % 60000) / 1000);
      hEl.textContent = pad(h);
      mEl.textContent = pad(m);
      sEl.textContent = pad(s);
    };
    tick();
    setInterval(tick, 1000);
  }

  // ====== ④ 分类 Banner ======
  let zhaoCatIdx = 0;
  function zhaoRenderCatBanner() {
    const track = zhaoEl('zhao_mk_cat_track');
    const dots = zhaoEl('zhao_mk_cat_dots');
    if (!track) return;
    track.innerHTML = ZHAO_MK_CAT_BANNERS.map((b) => `
      <a class="zhao_mk_cat_slide" href="#">
        <img src="${b.img}" alt="${b.title}">
        <div class="zhao_mk_cat_cap">
          <h3>${b.title}</h3>
          <p>${b.desc}</p>
        </div>
      </a>
    `).join('');
    dots.innerHTML = ZHAO_MK_CAT_BANNERS.map((_, i) =>
      `<button type="button" class="zhao_mk_cat_dot${i === 0 ? ' is_active' : ''}" data-i="${i}" aria-label="第${i + 1}张"></button>`
    ).join('');
    zhaoScrollCat(0);
  }

  function zhaoScrollCat(idx) {
    const track = zhaoEl('zhao_mk_cat_track');
    const dots = zhaoEl('zhao_mk_cat_dots');
    if (!track) return;
    zhaoCatIdx = (idx + ZHAO_MK_CAT_BANNERS.length) % ZHAO_MK_CAT_BANNERS.length;
    track.style.transform = `translateX(-${zhaoCatIdx * 100}%)`;
    if (dots) {
      Array.from(dots.children).forEach((d, i) => d.classList.toggle('is_active', i === zhaoCatIdx));
    }
  }

  // ====== ⑤ 用户测评 ======
  function zhaoRenderReviews() {
    const grid = zhaoEl('zhao_mk_review_grid');
    if (!grid) return;
    grid.innerHTML = ZHAO_MK_REVIEWS.map((r) => `
      <article class="zhao_mk_review">
        <div class="zhao_mk_review_img"><img src="${r.img}" alt="${r.user}的测评"></div>
        <div class="zhao_mk_review_body">
          <div class="zhao_mk_review_stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
          <p class="zhao_mk_review_text">${r.text}</p>
          <span class="zhao_mk_review_user">—— ${r.user}</span>
        </div>
      </article>
    `).join('');
  }

  // ====== ⑥ 官方小组 ======
  function zhaoRenderGroups() {
    const list = zhaoEl('zhao_mk_group_list');
    if (!list) return;
    list.innerHTML = ZHAO_MK_GROUPS.map((g) => `
      <li class="zhao_mk_group_item">
        <a href="group.html">
          <span class="zhao_mk_group_title">${g.title}</span>
          <span class="zhao_mk_group_meta">${g.author} · ${g.replies} 回应 · ${g.time}</span>
        </a>
      </li>
    `).join('');
  }

  // ====== 初始化 ======
  function zhaoInitMarket() {
    zhaoRenderBanner();
    zhaoRenderGrid('zhao_mk_new_grid', ZHAO_MK_BLOCKS.newGrid);
    zhaoRenderFlash();
    zhaoInitCountdown();
    zhaoRenderGrid('zhao_mk_hot_grid', ZHAO_MK_BLOCKS.hotGrid);
    zhaoRenderCatBanner();
    zhaoRenderGrid('zhao_mk_classic_grid', ZHAO_MK_BLOCKS.classicGrid);
    zhaoRenderGrid('zhao_mk_home_grid', ZHAO_MK_BLOCKS.homeGrid);
    zhaoRenderGrid('zhao_mk_travel_grid', ZHAO_MK_BLOCKS.travelGrid);
    zhaoRenderGrid('zhao_mk_stationery_grid', ZHAO_MK_BLOCKS.stationeryGrid);
    zhaoRenderReviews();
    zhaoRenderGroups();

    // Banner 自动轮播
    setInterval(() => zhaoGoBan(zhaoMkBanIdx + 1), 5000);
    zhaoEl('zhao_mk_ban_prev')?.addEventListener('click', () => zhaoGoBan(zhaoMkBanIdx - 1));
    zhaoEl('zhao_mk_ban_next')?.addEventListener('click', () => zhaoGoBan(zhaoMkBanIdx + 1));
    zhaoEl('zhao_mk_ban_dots')?.addEventListener('click', (e) => {
      const b = e.target.closest('.zhao_mk_dot');
      if (b) zhaoGoBan(Number(b.dataset.i));
    });

    // 分类 Banner
    zhaoEl('zhao_mk_cat_dots')?.addEventListener('click', (e) => {
      const b = e.target.closest('.zhao_mk_cat_dot');
      if (b) zhaoScrollCat(Number(b.dataset.i));
    });
    setInterval(() => zhaoScrollCat(zhaoCatIdx + 1), 4000);

    // 个人中心下拉
    const userBtn = zhaoEl('zhao_mk_user_btn');
    const userBox = zhaoEl('zhao_mk_user');
    if (userBtn && userBox) {
      userBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userBox.classList.toggle('is_open');
      });
      document.addEventListener('click', () => userBox.classList.remove('is_open'));
    }

    // 导航锚点高亮
    document.querySelectorAll('.zhao_mk_nav a').forEach((a) => {
      a.addEventListener('click', () => {
        document.querySelectorAll('.zhao_mk_nav a').forEach((x) => x.classList.remove('is_active'));
        a.classList.add('is_active');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zhaoInitMarket);
  } else {
    zhaoInitMarket();
  }
})();
