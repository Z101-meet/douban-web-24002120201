/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_time.js
 * 创建时间：2026-12-18  最后修改：2026-12-20
 * 大模型：Kimi-K3.1-Pro
 * 说明：豆瓣时间频道脚本（对标 m.douban.com/time/，完整 16 区块）
 */
(function () {
  'use strict';

  // ====== Banner 5 张（本地原站横幅，匹配 5 个指示点）======
  const ZHAO_BANNERS = [
    { img: 'images/time/banner-time-01.jpg', title: '爆诞', sub: '世界科幻200年' },
    { img: 'images/time/banner-rd-1.jpg', title: '以文学与时代的名义发声', sub: '与15部诺奖作品美妙相遇' },
    { img: 'images/time/banner-rd-2.jpg', title: '工作之苦', sub: '帮你寻找重建生活的答案' },
    { img: 'images/time/banner-rd-3.jpg', title: '如何读透一本书', sub: '12堂阅读写作训练课' },
    { img: 'images/time/banner-rd-4.jpg', title: '构筑新东方美学', sub: '奥斯卡得主叶锦添教你用视觉讲故事' }
  ];

  // ====== 统一课程卡片数据 ======
  // type: 音频/视频/图文, price: 现价, origin: 原价(可空), author: 主讲人, hue: HSL 渐变参考
  const ZHAO_COURSES = {
    // 新品上架主推
    newMain: {
      type: '图文', title: '当青年成为问题--日常生活中的传播学',
      subtitle: '新品上架：用传播学读懂你的社交密码',
      price: 49, origin: 99, author: '吴畅畅',
      cover: 'images/time/cover-course-01.jpg',
      desc: '本课程从自改革开放以来“青年作为一个问题”的角度切入，针对年轻人的友谊、亲密关系、职场、成长、追星与粉丝、原生家庭等热点话题从传播学的角度做出鞭辟入里的解读与分析。'
    },
    // 试读/试听
    reading: ['发刊词', '19_我们怎么如此痴迷抖音：短视频的事件性与趣味社会学（上）'],

    // 盛夏读书会
    dushuhui: [
      { type: '音频', title: '兴于微言——叶嘉莹的词学课堂', price: 99, hue: 340, cover: 'images/time/summer-01.jpg' },
      { type: '视频', title: '一出好戏的前世今生——赖声川的36堂编剧与创意课', price: 128, origin: 198, hue: 200, cover: 'images/time/summer-02.jpg' },
      { type: '音频', title: '人生自是有诗意——唐宋名篇背后的诗人情谊', price: 139, hue: 50, cover: 'images/time/summer-03.jpg' },
      { type: '音频', title: '品读四书——清华国学院儒学经典必修课', price: 99, hue: 30, cover: 'images/time/summer-04.jpg' }
    ],

    // 大咖驾到
    daka: [
      { type: '音频', title: '兴于微言——叶嘉莹的词学课堂', price: 99, author: '叶嘉莹', cover: 'images/time/summer-01.jpg', desc: '大方之家写小书，解读国故出新知。词学大家叶嘉莹先生尘封多年珍贵讲稿，洞见小词之中的隐忍持守、家国抱负，以直悟配合详析，见解独到，卓然成家。' },
      { type: '音频', title: '不能承受的生命之轻——听复旦教授梁永安深度解读', price: 49, origin: 98, author: '梁永安', cover: 'images/time/daka-02.jpg', desc: '复旦教授梁永安深度解读米兰·昆德拉的不朽之作——《不能承受的生命之轻》' },
      { type: '音频', title: '52倍人生——戴锦华大师电影课', price: 168, author: '戴锦华', cover: 'images/time/daka-03.png', desc: '每周为你深度解析一部世界经典电影。52周全年陪伴你看电影、学电影。' },
      { type: '音频', title: '作家的诞生——12位殿堂级作家的写作课', price: 99, author: '刁克利', cover: 'images/time/daka-04.jpg', desc: '横跨2800年人类文学史，走近12位殿堂级写作大师，中国人民大学刁克利教授10余年研究成果，向经典作家学写作' },
      { type: '音频', title: '醒来——北岛和朋友们的诗歌课', price: 128, author: '北岛和朋友们', cover: 'images/time/daka-05.png', desc: '北岛和朋友们为你讲述诗人传奇故事，解读文化历史背景，细析诗句幽微妙处。' }
    ],

    // 精品畅销
    best: [
      { type: '音频', title: '了不起的文明现场——一线考古队长带你探秘历史', price: 79, origin: 129, author: '李零', cover: 'images/time/best-01.jpg', desc: '11位中国考古名家道来十处中国考古名扬海内的惊世发现，为您特别定制一场用声音“考古”的中华文明溯源之旅。' },
      { type: '音频', title: '如何读透一本书——12堂阅读写作训练课', price: 98, author: '付如初', cover: 'images/time/best-02.jpg', desc: '用书评检验你的阅读' }
    ],

    // 文学艺术
    literature: [
      { type: '音频', title: '品读四书——清华国学院儒学经典必修课', price: 99, author: '陈来', cover: 'images/time/summer-04.jpg', desc: '国学名家讲解先秦儒学，在当代语境里阐发儒家核心思想，讲清儒学的价值，建构新时代文化自信。' },
      { type: '音频', title: '兴于微言——叶嘉莹的词学课堂', price: 99, author: '叶嘉莹', cover: 'images/time/summer-01.jpg', desc: '大方之家写小书，解读国故出新知。词学大家叶嘉莹先生尘封多年珍贵讲稿，洞见小词之中的隐忍持守、家国抱负，以直悟配合详析，见解独到，卓然成家。' },
      { type: '音频', title: '不能承受的生命之轻——听复旦教授梁永安深度解读', price: 49, origin: 98, author: '梁永安', cover: 'images/time/daka-02.jpg', desc: '复旦教授梁永安深度解读米兰·昆德拉的不朽之作——《不能承受的生命之轻》' },
      { type: '音频', title: '醒来——北岛和朋友们的诗歌课', price: 128, author: '北岛和朋友们', cover: 'images/time/daka-05.png', desc: '北岛和朋友们为你讲述诗人传奇故事，解读文化历史背景，细析诗句幽微妙处。' },
      { type: '音频', title: '12文豪——围绕日本文学的冒险', price: 88, author: '李长声', cover: 'images/time/literature-05.jpg', desc: '中国著名知日作家李长声，带你从十二位日本文豪出发，领略日本文学的精华，发现日本文化的趣味。' },
      { type: '音频', title: '我们的女性400年——文学里的女性主义简史', price: 59, author: '译文讲书工作室', cover: 'images/time/literature-06.png', desc: '剖析隐藏在10部名著背后的女性简史' }
    ],

    // 社科人文
    social: [
      { type: '音频', title: '哲学闪耀时——不一样的西方哲学史', price: 128, author: '雷思温', cover: 'images/time/social-01.png', desc: '看顶级哲学家如何拓展人类思维边界' },
      { type: '音频', title: '工作之苦——解决2020年代的工作新问题', price: 99, author: '梁永安', cover: 'images/time/social-02.jpg', desc: '工作中的30种苦能给我们未来带来什么？' },
      { type: '音频', title: '迷途的苍穹——科幻世界漫游指南', price: 49, origin: 99, author: '汪诘', cover: 'images/time/social-03.jpg', desc: '科幻迷不容错过的古今中外经典科幻作品解读' },
      { type: '音频', title: '葛剑雄讲中国史——50个关键词复原历史真相', price: 99, origin: 129, author: '葛剑雄', cover: 'images/time/social-04.png', desc: '用50个关键词，还原中国历史的真相。' }
    ],

    // 观影指南
    movie: [
      { type: '图文', title: '不寻常世界——5部世界经典恐怖电影', price: 29, author: '常江和先锋电影人们', cover: 'images/time/movie-course-01.png', desc: '详解5部超经典电影，看懂世界经典恐怖电影必读。' },
      { type: '音频', title: '黑泽明与杨德昌——焦雄屏电影大师手册', price: 68, author: '焦雄屏', cover: 'images/time/movie-course-02.jpg', desc: '透过电影，探寻黑泽明与杨德昌的电影人生。' },
      { type: '视频', title: '李安解读立体电影', price: 0, origin: 299, author: '李安', cover: 'images/time/movie-course-03.jpg', desc: '听安叔分享自己职业生涯中不断探索、获得新知的动力与渠道。' },
      { type: '视频', title: '微电影剧作——如何在剧作中运用观众心理学', price: 99, author: '刘纯羽', cover: 'images/time/movie-course-04.jpg', desc: '如何进行微电影剧本创作，揭秘微电影是如何创作的。' },
      { type: '图文', title: '邪典电影本纪——亚文化电影50讲', price: 68, author: '常江和先锋电影人们', cover: 'images/time/movie-course-05.png', desc: '视觉冲击外，探索Cult亚文化的精神内核' }
    ],

    // 生活美学
    life: [
      { type: '视频', title: '哈基米大课堂——猫咪铲屎官的自我修养', price: 75, author: '张杰/张莉/刘波/刘悦晨', cover: 'images/time/life-01.jpg', desc: '科学养猫必修视频课共13讲，实地拍摄15个品种，近100只猫。4位专家，4个专业方向，帮助你解决养猫难题。' },
      { type: '视频', title: '摄影师之眼——世界摄影大师迈克尔·弗里曼的摄影构图课', price: 199, origin: 299, author: '迈克尔·弗里曼', cover: 'images/time/life-02.jpg', desc: '世界摄影技法大师的构图秘诀，教你拍出好照片。' },
      { type: '音频', title: '一碗茶的款待——日本茶道的形与心', price: 78, origin: 98, author: '张南揽', cover: 'images/time/life-03.png', desc: '领略日本文化国粹，东方美学体系之集大成者。回归侘寂美学的原点，在茶的老灵魂里，参透生活真味，观照日常自心。' },
      { type: '音频', title: '一步到位的收纳法——20堂课打造不凌乱的家', price: 99, author: '李苑', cover: 'images/time/life-04.jpg', desc: '一个可随时实践，尽可能实现理想生活的一步到位收纳法' },
      { type: '视频', title: '怦然心动的瞬间----14堂餐桌美学课', price: 59, origin: 99, author: '唐七', cover: 'images/time/life-05.png', desc: '营造餐桌氛围，就是经营好好珍重的关系。让那些互相对坐的时刻，成为生命中怦然心动的体验。' }
    ],

    // 音乐生活
    music: [
      { type: '音频', title: '古典音乐的奇幻之旅——从入门到上瘾的108堂课', price: 128, author: '彭广林', cover: 'images/time/music-course-01.jpg', desc: '台湾东吴大学教授彭广林将古典乐“翻译”给你听。古典音乐不简单，但只要掌握正确的方法，可以轻松听懂。' },
      { type: '音频', title: '喝咖啡时遇见巴赫——听懂“音乐之父”的经典名曲', price: 29, author: '彭广林', cover: 'images/time/music-course-02.jpg', desc: '听懂巴赫，把经典“世界名曲”翻译给你听。' },
      { type: '视频', title: '玩•乐队——高旗和伙伴们的音乐课', price: 179, author: '高旗和朋友们', cover: 'images/time/music-course-03.jpg', desc: '在豆瓣影人PRO大师课中，著名音乐人高旗，与同为知名音乐人的好友们——邓讴歌、陈劲、万菲、鲁晓，从吉他、贝斯、键盘、鼓这乐队四大件儿的基本功开始，重温练习要素、梳理基本乐理、讲述合奏技巧、展现专业舞台。' },
      { type: '音频', title: '醉美中国风——零基础也能听中国古典音乐', price: 99, author: '刘岠渭', cover: 'images/time/music-course-04.jpg', desc: '台湾音乐大师刘岠渭带你聆听醉美中国风' },
      { type: '音频', title: '古典音乐的奇幻之旅——从入门到上瘾的108堂课', price: 128, author: '彭广林', cover: 'images/time/music-course-01.jpg', desc: '台湾东吴大学教授彭广林将古典乐“翻译”给你听。古典音乐不简单，但只要掌握正确的方法，可以轻松听懂。' }
    ],

    // 豆瓣影人PRO大师课
    pro: [
      { type: '视频', title: '打开电影声音的魔盒——好莱坞声音设计大师课', price: 199, author: '莱斯利·沙茨', cover: 'images/time/pro-01.jpg' },
      { type: '视频', title: '一剧之本——好莱坞编剧教父大师课', price: 199, author: '理查德·沃尔特', cover: 'images/time/pro-02.jpg' },
      { type: '视频', title: '好莱坞特效大师课——从概念艺术到3D建模', price: 299, author: '亚伦. 西姆斯', cover: 'images/time/pro-03.jpg', desc: '亚伦. 西姆斯，Aaron Sims，经验丰富的概念艺术家，好莱坞知名特效工作室的拥有者。斯坦.李、史蒂文.斯皮尔伯格御用前期特效艺术家。参与过《神奇女侠》《人猿星球》《头号玩家》《小丑惊魂》《金刚狼》《超凡蜘蛛侠》《人工智能》等诸多大片，履历华丽，经验无数。' },
      { type: '视频', title: '好莱坞人像布光课——美恐摄影大师教你立刻出师', price: 299, author: '苏克·梅德斯维奇', cover: 'images/time/pro-04.jpg' },
      { type: '视频', title: '影视创业者必读——好莱坞影视从业第一课', price: 99, origin: 199, author: 'Larry Namer', cover: 'images/time/pro-05.jpg', desc: 'Larry Namer带你领略一个真实的电影电视娱乐业' }
    ],

    // 精品KEY专栏
    key: [
      { type: '图文', title: '拍张好照片——10分钟搞定旅行摄影', price: 29, author: '七七', cover: 'images/time/key-01.png', desc: '旅行的路上这样拍才够味！这样就能拍出旅行美照！' },
      { type: '音频', title: '笔落惊风雨——你不可不知的中国三大名画', price: 29, author: '曾孜荣', cover: 'images/time/key-02.png', desc: '在中国绘画的迷人细节里，发现华夏美学传承千年的秘密……' },
      { type: '音频', title: '停止无谓忙碌——30分钟解决空虚感的困扰', price: 9.9, origin: 29, author: '赵嘉路', cover: 'images/time/key-03.jpg', desc: '赶走空虚感，走出生活空洞无力的怪圈。' },
      { type: '音频', title: '喝咖啡时遇见巴赫——听懂“音乐之父”的经典名曲', price: 29, author: '彭广林', cover: 'images/time/music-course-02.jpg', desc: '听懂巴赫，把经典“世界名曲”翻译给你听。' }
    ]
  };

  // ====== 工具 ======
  const zhaoEl = (id) => document.getElementById(id);
  const zhaoGrad = (h) => `linear-gradient(135deg, hsl(${h},50%,42%), hsl(${(h + 35) % 360},60%,32%))`;
  const zhaoPriceHtml = (p) => {
    const { price, origin } = p;
    if (origin) return `<span class="zhao_c_pay">¥${Number(price).toFixed(2)}</span><span class="zhao_c_origin">¥${Number(origin).toFixed(2)}</span>`;
    return `<span class="zhao_c_pay${price === 0 ? ' zhao_free' : ''}">${price === 0 ? '免费' : '¥' + Number(price).toFixed(2)}</span>`;
  };

  // ====== 1. 白色二级导航栏（5 圆形图标）======
  function zhaoRenderSubnav() {
    const nav = zhaoEl('zhao_time_subnav');
    if (!nav) return;
    const items = [
      { label: '青椒学院', icon: 'book', color: '#ff6f91' },
      { label: '时间发现', icon: 'clock', color: '#5276d7' },
      { label: '全部专栏', icon: 'grid', color: '#f3b52d' },
      { label: '签到', icon: 'edit', color: '#a474ce' },
      { label: '我的', icon: 'user', color: '#58b965' }
    ];
    nav.innerHTML = items.map((it) => `
      <a class="zhao_subnav_item" href="#">
        <span class="zhao_subnav_circle" style="background:${it.color}">${zhaoIcon(it.icon)}</span>
        <span class="zhao_subnav_label">${it.label}</span>
      </a>
    `).join('');
  }

  // ====== 2. Banner 轮播 ======
  let zhaoBanIdx = 0;
  function zhaoRenderBanner() {
    const track = zhaoEl('zhao_time_banner_track');
    const dots = zhaoEl('zhao_time_banner_dots');
    if (!track) return;
    track.innerHTML = ZHAO_BANNERS.map((b, i) => `
      <div class="zhao_ban_slide${i === zhaoBanIdx ? ' is_active' : ''}"
           style="background:url('${b.img}') center/cover no-repeat"
           role="img" aria-label="${b.title}：${b.sub}"></div>
    `).join('');
    dots.innerHTML = ZHAO_BANNERS.map((_, i) =>
      `<button type="button" class="zhao_ban_dot${i === zhaoBanIdx ? ' is_active' : ''}" data-i="${i}"></button>`
    ).join('');
  }
  function zhaoRotateBanner() {
    setInterval(() => {
      zhaoBanIdx = (zhaoBanIdx + 1) % ZHAO_BANNERS.length;
      zhaoRenderBanner();
    }, 4500);
  }

  // ====== 3. 新品上架 ======
  function zhaoRenderNew() {
    const main = zhaoEl('zhao_time_new_main');
    const reading = zhaoEl('zhao_time_reading');
    const d = ZHAO_COURSES.newMain;
    zhaoEl('zhao_time_new_title').textContent = d.subtitle;
    main.innerHTML = `
      <a class="zhao_new_card" href="#">
        <div class="zhao_new_cover">
          <img src="${d.cover}" alt="${d.title}">
          <span class="zhao_new_tag">${d.type}</span>
        </div>
        <div class="zhao_new_body">
          <div class="zhao_new_heading">
            <h3>${d.title}</h3>
            <div class="zhao_new_price"><strong>${d.price.toFixed(2)}<small>元</small></strong><del>${d.origin.toFixed(2)}元</del></div>
          </div>
          <p class="zhao_new_author">主讲人 ${d.author}</p>
          <p class="zhao_new_desc">${d.desc}</p>
        </div>
      </a>
    `;
    reading.innerHTML = ZHAO_COURSES.reading.map((t) => `
      <a class="zhao_trial_card" href="#">
        <span class="zhao_trial_badge">
          <svg class="zhao_trial_icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" stroke="currentColor"/><path d="M8 7h8M8 11h8M8 15h5" stroke="currentColor"/></svg>
          <small>试读</small>
        </span>
        <span class="zhao_trial_text">${t}</span>
      </a>
    `).join('');
  }

  // ====== 4. 通用小卡行（盛夏读书会 / 大咖驾到）======
  function zhaoRenderSmallRow(idKey, domId) {
    const row = zhaoEl(domId);
    if (!row) return;
    const courses = ZHAO_COURSES[idKey];
    const zhaoIsSummer = idKey === 'dushuhui';
    if (idKey === 'daka') {
      row.innerHTML = courses.map((c) => `
        <a class="zhao_daka_item" href="#">
          <div class="zhao_daka_cover" style="background:url('${c.cover}') center/cover no-repeat" role="img" aria-label="${c.title}">
            <span class="zhao_daka_tag">${c.type}</span>
          </div>
          <div class="zhao_daka_body">
            <div class="zhao_daka_heading">
              <h3>${c.title}</h3>
              <div class="zhao_daka_price"><strong>${c.price.toFixed(2)}<small>元</small></strong>${c.origin ? `<del>${c.origin.toFixed(2)}元</del>` : ''}</div>
            </div>
            <p class="zhao_daka_author">主讲人 ${c.author}</p>
            ${c.desc ? `<p class="zhao_daka_desc">${c.desc}</p>` : ''}
          </div>
        </a>
      `).join('');
      return;
    }
    row.innerHTML = courses.map((c) => {
      const zhaoCoverStyle = c.cover ? `background:url('${c.cover}') center/cover no-repeat` : `background:${zhaoGrad(c.hue)}`;
      const zhaoPrice = zhaoIsSummer
        ? `<span class="zhao_summer_pay">${c.price.toFixed(2)}元</span>${c.origin ? `<del class="zhao_summer_origin">${c.origin.toFixed(2)}元</del>` : ''}`
        : zhaoPriceHtml({ price: c.price, origin: c.origin });
      return `
        <a class="zhao_small_card" href="#">
          <div class="zhao_small_cover" style="${zhaoCoverStyle}" role="img" aria-label="${c.title}">
            <span class="zhao_small_tag">${c.type}</span>
          </div>
          <h4>${c.title}</h4>
          ${c.author ? `<p class="zhao_small_author">${c.author}</p>` : ''}
          <div class="zhao_small_price">${zhaoPrice}</div>
        </a>
      `;
    }).join('');
  }

  // ====== 5. 青椒学院 ======
  function zhaoRenderQingjiao() {
    const el = zhaoEl('zhao_time_qingjiao');
    if (!el) return;
    el.innerHTML = `
      <a class="zhao_qingjiao_card" href="#">
        <div class="zhao_qingjiao_cover" style="background:url('images/time/qingjiao.png') center/cover no-repeat" role="img" aria-label="青椒学院"></div>
        <div class="zhao_qingjiao_left">
          <div class="zhao_qingjiao_heading">
            <h3>青椒学院</h3>
            <div class="zhao_qingjiao_price"><strong>199.00<small>元</small></strong><del>425.00元</del></div>
          </div>
          <p class="zhao_qingjiao_desc">从接地气的生活问题<br>到前沿的学科知识</p>
          <p class="zhao_qingjiao_detail">包含15个专栏，总价425元，购买此包，仅需 199元就能拥有全部专栏。</p>
        </div>
      </a>
      <div class="zhao_qingjiao_strip"><img src="images/time/qingjiao-strip.jpg" alt="青椒学院包含的15个专栏封面"></div>
      <a class="zhao_qingjiao_recommend" href="#">
        <h3>切断你习以为常的想法——认知世界的15个思想实验</h3>
        <p>作者: 田洁</p>
      </a>
    `;
  }

  // ====== 6. 精品畅销 ======
  function zhaoRenderBest() {
    const grid = zhaoEl('zhao_time_best_grid');
    if (!grid) return;
    // 与大咖驾到共用原站横向课程行结构
    grid.innerHTML = ZHAO_COURSES.best.map((c) => `
      <a class="zhao_daka_item" href="#">
        <div class="zhao_daka_cover" style="background:url('${c.cover}') center/cover no-repeat" role="img" aria-label="${c.title}">
          <span class="zhao_daka_tag">${c.type}</span>
        </div>
        <div class="zhao_daka_body">
          <div class="zhao_daka_heading">
            <h3>${c.title}</h3>
            <div class="zhao_daka_price"><strong>${c.price.toFixed(2)}<small>元</small></strong>${c.origin ? `<del>${c.origin.toFixed(2)}元</del>` : ''}</div>
          </div>
          <p class="zhao_daka_author">主讲人 ${c.author}</p>
          <p class="zhao_daka_desc">${c.desc}</p>
        </div>
      </a>
    `).join('');
  }

  // ====== 7. 七大品类分区 ======
  function zhaoRenderCat(key, domId) {
    const grid = zhaoEl(domId);
    if (!grid) return;
    if (key === 'literature' || key === 'social' || key === 'movie' || key === 'life' || key === 'music' || key === 'pro' || key === 'key') {
      grid.innerHTML = ZHAO_COURSES[key].map((c) => `
        <a class="zhao_daka_item" href="#">
          <div class="zhao_daka_cover" style="background:url('${c.cover}') center/cover no-repeat" role="img" aria-label="${c.title}">
            <span class="zhao_daka_tag">${c.type}</span>
          </div>
          <div class="zhao_daka_body">
            <div class="zhao_daka_heading">
              <h3>${c.title}</h3>
              <div class="zhao_daka_price"><strong>${c.price.toFixed(2)}<small>元</small></strong>${c.origin ? `<del>${c.origin.toFixed(2)}元</del>` : ''}</div>
            </div>
            <p class="zhao_daka_author">主讲人 ${c.author}</p>
            ${c.desc ? `<p class="zhao_daka_desc">${c.desc}</p>` : ''}
          </div>
        </a>
      `).join('');
      return;
    }
    grid.innerHTML = ZHAO_COURSES[key].map((c) => `
      <a class="zhao_cat_card" href="#">
        <div class="zhao_cat_cover" style="background:${zhaoGrad(c.hue)}">
          <span class="zhao_cat_tag">${c.type}</span>
        </div>
        <h4>${c.title}</h4>
        <p class="zhao_cat_author">${c.author || ''}</p>
        <div class="zhao_cat_price">${zhaoPriceHtml({ price: c.price, origin: c.origin })}</div>
      </a>
    `).join('');
  }

  // ====== 初始化 ======
  function zhaoInitTime() {
    zhaoRenderSubnav();
    zhaoRenderBanner();
    zhaoRotateBanner();
    zhaoRenderNew();
    zhaoRenderSmallRow('dushuhui', 'zhao_time_row_dushuhui');
    zhaoRenderSmallRow('daka', 'zhao_time_row_daka');
    zhaoRenderQingjiao();
    zhaoRenderBest();
    zhaoRenderCat('literature', 'zhao_time_cat_literature_grid');
    zhaoRenderCat('social', 'zhao_time_cat_social_grid');
    zhaoRenderCat('movie', 'zhao_time_cat_movie_grid');
    zhaoRenderCat('life', 'zhao_time_cat_life_grid');
    zhaoRenderCat('music', 'zhao_time_cat_music_grid');
    zhaoRenderCat('pro', 'zhao_time_cat_pro_grid');
    zhaoRenderCat('key', 'zhao_time_cat_key_grid');

    // Banner dots 切换
    zhaoEl('zhao_time_banner_dots')?.addEventListener('click', (e) => {
      const b = e.target.closest('.zhao_ban_dot');
      if (!b) return;
      zhaoBanIdx = Number(b.dataset.i);
      zhaoRenderBanner();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zhaoInitTime);
  } else {
    zhaoInitTime();
  }
})();
