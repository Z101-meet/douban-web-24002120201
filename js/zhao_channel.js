/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_channel.js
 * 创建时间：2026-12-14
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：音乐 / 同城 / 小组三个频道页的渲染脚本，按 body[data-page] 分流：
 *       1. 音乐：用电影接口数据生成「影视原声专辑」网格，支持评分 / 热度 / 最新排序
 *       2. 同城：本地演示活动数据 + 城市筛选
 *       3. 小组：本地演示小组数据 + 最新话题列表
 */

const zhaoChannelState = { albumSort: 'rating', city: '全部' };

/* ============================================================
   一、音乐频道：影视原声专辑
   ============================================================ */
function zhaoAlbumCardHtml(zhaoMovie) {
  const zhaoYear = zhaoMovie.year || '';
  const zhaoTracks = Math.max(6, Math.round((Number(zhaoMovie.duration) || 96) / 8));
  return `
    <a class="zhao_album" href="movie-detail.html?id=${zhaoMovie.movie_id}" title="查看《${zhaoEscape(zhaoMovie.title)}》条目页">
      <div class="zhao_album_cover">
        <img src="${zhaoEscape(zhaoMovie.cover)}" alt="《${zhaoEscape(zhaoMovie.title)}》原声专辑封面" loading="lazy">
      </div>
      <div class="zhao_album_body">
        <p class="zhao_album_title">《${zhaoEscape(zhaoMovie.title)}》原声大碟</p>
        <p class="zhao_album_meta">
          <span>${zhaoYear} · ${zhaoTracks} 首</span>
          <span class="zhao_album_score">${Number(zhaoMovie.rating).toFixed(1)}</span>
        </p>
      </div>
    </a>`;
}

async function zhaoLoadAlbums() {
  const zhaoHost = document.getElementById('zhao_album_grid');
  if (!zhaoHost) {
    return;
  }
  try {
    const zhaoData = await zhaoApi.movies.list({ page: 1, size: 24, sort: zhaoChannelState.albumSort });
    zhaoHost.innerHTML = zhaoData.list.map((zhaoMovie) => zhaoAlbumCardHtml(zhaoMovie)).join('');
    const zhaoCount = document.getElementById('zhao_album_count');
    if (zhaoCount) {
      zhaoCount.textContent = zhaoData.total;
    }
  } catch (zhaoError) {
    zhaoHost.innerHTML = '<div class="zhao_empty" style="grid-column: 1 / -1;">原声专辑加载失败，请稍后重试</div>';
    console.error('[zhao_channel] 原声专辑加载失败：', zhaoError);
  }
}

function zhaoBindAlbumTabs() {
  const zhaoTabs = document.getElementById('zhao_album_tabs');
  if (!zhaoTabs) {
    return;
  }
  zhaoTabs.addEventListener('click', (zhaoEvent) => {
    const zhaoBtn = zhaoEvent.target.closest('[data-sort]');
    if (!zhaoBtn) {
      return;
    }
    zhaoTabs.querySelectorAll('[data-sort]').forEach((zhaoNode) => {
      zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn);
    });
    zhaoChannelState.albumSort = zhaoBtn.dataset.sort;
    zhaoLoadAlbums();
  });
}

/* ============================================================
   二、同城频道：演示活动数据
   ============================================================ */
const ZHAO_EVENTS = [
  { title: '《霸王别姬》4K 修复版放映 + 映后聊', type: '观影会', city: '北京', place: '朝阳区 · 三里屯影城 3 号厅', date: '2026-12-18', time: '19:30', host: '光影捕手', joined: 42, fee: '免费' },
  { title: '《肖申克的救赎》十周年重映专场', type: '放映', city: '上海', place: '徐汇区 · 衡山电影院', date: '2026-12-19', time: '14:00', host: '南风', joined: 88, fee: '¥ 45' },
  { title: '《活着》原著与电影改编读书会', type: '读书会', city: '北京', place: '东城区 · 三联韬奋书店二楼', date: '2026-12-20', time: '15:00', host: '纸上旅人', joined: 26, fee: '免费' },
  { title: '科幻片马拉松：《星际穿越》+《盗梦空间》连映', type: '观影会', city: '广州', place: '天河区 · 飞扬影城 IMAX 厅', date: '2026-12-21', time: '13:30', host: '夜航星', joined: 120, fee: '¥ 80' },
  { title: '《千与千寻》亲子专场', type: '放映', city: '成都', place: '锦江区 · 太平洋影城', date: '2026-12-21', time: '10:30', host: '胶片爱好者', joined: 65, fee: '¥ 35' },
  { title: '「一年读 12 本书」共读计划第 4 期', type: '读书会', city: '杭州', place: '西湖区 · 晓风书屋', date: '2026-12-22', time: '19:00', host: '南风', joined: 18, fee: '免费' },
  { title: '黑色电影专题：《教父》三部曲赏析', type: '观影会', city: '上海', place: '静安区 · 大光明电影院', date: '2026-12-24', time: '18:30', host: '林深见鹿', joined: 54, fee: '¥ 60' },
  { title: '《我不是药神》社会议题讨论会', type: '讨论会', city: '广州', place: '越秀区 · 方所书店', date: '2026-12-26', time: '15:30', host: '夜航星', joined: 33, fee: '免费' },
  { title: '《哪吒之魔童降世》国漫主题展映', type: '放映', city: '成都', place: '武侯区 · 峨影 1958 电影城', date: '2026-12-27', time: '16:00', host: '胶片爱好者', joined: 71, fee: '¥ 40' },
  { title: '剧本朗读会：把《让子弹飞》读一遍', type: '读书会', city: '北京', place: '西城区 · 单向空间', date: '2026-12-28', time: '14:00', host: '纸上旅人', joined: 24, fee: '¥ 20' }
];

function zhaoEventHtml(zhaoEvent) {
  const zhaoDate = new Date(`${zhaoEvent.date}T00:00:00`);
  const zhaoWeek = '日一二三四五六'[zhaoDate.getDay()];
  const zhaoMonth = String(zhaoDate.getMonth() + 1).padStart(2, '0');
  const zhaoDay = String(zhaoDate.getDate()).padStart(2, '0');
  return `
    <article class="zhao_event">
      <div class="zhao_event_date">
        <div class="zhao_event_day">${zhaoMonth}/${zhaoDay}</div>
        <div class="zhao_event_month">周${zhaoWeek} ${zhaoEvent.time}</div>
      </div>
      <div class="zhao_event_body">
        <p class="zhao_event_title">${zhaoEscape(zhaoEvent.title)}</p>
        <div class="zhao_event_meta">
          <span class="zhao_event_tag">${zhaoEscape(zhaoEvent.type)}</span>
          <span>${zhaoEscape(zhaoEvent.city)} · ${zhaoEscape(zhaoEvent.place)}</span>
          <span>发起人 ${zhaoEscape(zhaoEvent.host)}</span>
          <span>${zhaoEscape(zhaoEvent.fee)}</span>
        </div>
      </div>
      <div class="zhao_event_join"><b>${zhaoEvent.joined}</b>人已报名</div>
    </article>`;
}

function zhaoRenderEvents() {
  const zhaoHost = document.getElementById('zhao_event_list');
  if (!zhaoHost) {
    return;
  }
  const zhaoFiltered = zhaoChannelState.city === '全部'
    ? ZHAO_EVENTS
    : ZHAO_EVENTS.filter((zhaoEvent) => zhaoEvent.city === zhaoChannelState.city);
  zhaoHost.innerHTML = zhaoFiltered.length
    ? zhaoFiltered.map((zhaoEvent) => zhaoEventHtml(zhaoEvent)).join('')
    : '<div class="zhao_empty">该城市暂无活动</div>';
}

function zhaoInitCity() {
  const zhaoChips = document.getElementById('zhao_city_chips');
  const zhaoCount = document.getElementById('zhao_event_count');
  if (zhaoCount) {
    zhaoCount.textContent = ZHAO_EVENTS.length;
  }
  if (zhaoChips) {
    const zhaoCities = ['全部', ...new Set(ZHAO_EVENTS.map((zhaoEvent) => zhaoEvent.city))];
    zhaoChips.innerHTML = zhaoCities
      .map((zhaoCity) => `<button class="zhao_city_chip${zhaoCity === '全部' ? ' is_active' : ''}" type="button" data-city="${zhaoCity}">${zhaoCity}</button>`)
      .join('');
    zhaoChips.addEventListener('click', (zhaoEvent) => {
      const zhaoBtn = zhaoEvent.target.closest('[data-city]');
      if (!zhaoBtn) {
        return;
      }
      zhaoChips.querySelectorAll('[data-city]').forEach((zhaoNode) => {
        zhaoNode.classList.toggle('is_active', zhaoNode === zhaoBtn);
      });
      zhaoChannelState.city = zhaoBtn.dataset.city;
      zhaoRenderEvents();
    });
  }
  zhaoRenderEvents();
}

/* ============================================================
   三、小组频道：演示小组数据
   ============================================================ */
const ZHAO_GROUPS = [
  {
    name: '看片聊细节',
    members: 12840,
    today: 36,
    desc: '只聊剧情、表演与镜头语言，不讨论未上映影片的剧透。',
    topics: [
      { title: '《盗梦空间》结尾的陀螺到底停没停？', replies: 216, kw: '盗梦空间' },
      { title: '《星际穿越》五维空间那段为什么让人起鸡皮疙瘩', replies: 143, kw: '星际穿越' }
    ]
  },
  {
    name: '书单交换所',
    members: 9260,
    today: 21,
    desc: '每人一本，交换最近读到的好书与摘抄。',
    topics: [
      { title: '《活着》读完沉默了很久，来说说余华的分寸感', replies: 98, kw: '活着' },
      { title: '求推荐：和《解忧杂货店》气质相近的小说', replies: 61, kw: '解忧杂货店' }
    ]
  },
  {
    name: '国产片观察',
    members: 7310,
    today: 48,
    desc: '关注华语电影的创作变化，从类型片到作者电影。',
    topics: [
      { title: '《我不是药神》的现实主义为什么后劲这么大', replies: 187, kw: '我不是药神' },
      { title: '《让子弹飞》到底还能解读出多少层', replies: 254, kw: '让子弹飞' }
    ]
  },
  {
    name: '动画研究所',
    members: 5240,
    today: 15,
    desc: '从吉卜力到国产动画，聊分镜、色彩与配乐。',
    topics: [
      { title: '《千与千寻》里那些被忽略的生活细节', replies: 112, kw: '千与千寻' },
      { title: '《疯狂动物城》的城市设计有多用心', replies: 76, kw: '疯狂动物城' }
    ]
  },
  {
    name: '台词收藏家',
    members: 4180,
    today: 9,
    desc: '一句台词就能记住一部电影，欢迎贴出你的私藏。',
    topics: [
      { title: '《霸王别姬》里最难忘的一句台词', replies: 167, kw: '霸王别姬' },
      { title: '《海上钢琴师》那段关于陆地的独白', replies: 88, kw: '海上钢琴师' }
    ]
  },
  {
    name: '深夜放映厅',
    members: 3050,
    today: 12,
    desc: '晚上十一点后开聊，专治片荒。',
    topics: [
      { title: '今晚看《忠犬八公的故事》，备好纸巾', replies: 54, kw: '忠犬八公的故事' },
      { title: '《熔炉》看完需要缓一缓', replies: 71, kw: '熔炉' }
    ]
  }
];

function zhaoGroupHtml(zhaoGroup) {
  const zhaoTopics = zhaoGroup.topics
    .map((zhaoTopic) => `
      <a class="zhao_group_topic" href="search.html?kw=${encodeURIComponent(zhaoTopic.kw)}">
        <span>${zhaoEscape(zhaoTopic.title)}</span>
        <em>${zhaoTopic.replies} 回应</em>
      </a>`)
    .join('');
  return `
    <article class="zhao_group">
      <div class="zhao_group_head">
        <div class="zhao_group_mark">${zhaoEscape(zhaoGroup.name.slice(0, 1))}</div>
        <div>
          <p class="zhao_group_name">${zhaoEscape(zhaoGroup.name)}</p>
          <p class="zhao_group_meta">${zhaoFormatCount(zhaoGroup.members)} 位成员 · 今日 ${zhaoGroup.today} 条新话题</p>
        </div>
      </div>
      <p class="zhao_group_desc">${zhaoEscape(zhaoGroup.desc)}</p>
      <div class="zhao_group_topics">${zhaoTopics}</div>
    </article>`;
}

function zhaoInitGroups() {
  const zhaoHost = document.getElementById('zhao_group_list');
  const zhaoCount = document.getElementById('zhao_group_count');
  if (zhaoCount) {
    zhaoCount.textContent = ZHAO_GROUPS.length;
  }
  if (zhaoHost) {
    zhaoHost.innerHTML = ZHAO_GROUPS.map((zhaoGroup) => zhaoGroupHtml(zhaoGroup)).join('');
  }
}

/* ============================================================
   四、按页面分流初始化
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const zhaoPage = document.body.dataset.page;
  if (zhaoPage === 'music') {
    zhaoBindAlbumTabs();
    zhaoLoadAlbums();
  } else if (zhaoPage === 'city') {
    zhaoInitCity();
  } else if (zhaoPage === 'group') {
    zhaoInitGroups();
  }
});
