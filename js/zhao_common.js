/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：js/zhao_common.js（全站公共脚本）
 * 创建时间：2026-12-10  最后修改：2026-12-20
 * 大模型：Kimi-K3.1-Pro
 * 说明：豆瓣 PC 端模仿项目公共脚本。职责：
 *       1. zhaoRequest() 统一请求封装（自动携带 token、统一处理 401、失败回退静态数据）
 *       2. 登录态工具（token / 用户信息读写、退出登录）
 *       3. 自定义 SVG 图标 sprite 注入（<symbol> + <use>，全本地无外链）
 *       4. 页头导航、页脚、返回顶部、滚动入场动画、轻提示等公共 UI
 */

/* ============================================================
   一、基础配置与登录态
   ============================================================ */
const ZHAO_API_BASE = ''; // 与后端同源部署，留空即可
const ZHAO_TOKEN_KEY = 'zhao_douban_token';
const ZHAO_USER_KEY = 'zhao_douban_user';
const ZHAO_PAGE = (document.body && document.body.dataset.page) || '';

/** 读取本地 token */
function zhaoGetToken() {
  return localStorage.getItem(ZHAO_TOKEN_KEY) || '';
}

/** 保存登录态 */
function zhaoSaveAuth(zhaoToken, zhaoUser) {
  localStorage.setItem(ZHAO_TOKEN_KEY, zhaoToken);
  localStorage.setItem(ZHAO_USER_KEY, JSON.stringify(zhaoUser));
}

/** 读取缓存的用户信息 */
function zhaoGetUser() {
  try {
    return JSON.parse(localStorage.getItem(ZHAO_USER_KEY) || 'null');
  } catch (zhaoError) {
    return null;
  }
}

/** 是否已登录 */
function zhaoIsLogin() {
  return Boolean(zhaoGetToken());
}

/** 清除登录态 */
function zhaoClearAuth() {
  localStorage.removeItem(ZHAO_TOKEN_KEY);
  localStorage.removeItem(ZHAO_USER_KEY);
}

/** 退出登录并回到首页 */
function zhaoLogout() {
  zhaoClearAuth();
  zhaoToast('已退出登录');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
}

/**
 * 生成登录页地址（带站内回跳参数）
 * 说明：回跳地址取完整路径（去掉开头的 /），这样 admin/ 子目录页面登录后
 *       仍能回到 admin/xxx.html，而不是丢失目录层级。
 */
function zhaoLoginUrl() {
  const zhaoRedirect = encodeURIComponent(`${window.location.pathname.replace(/^\//, '')}${window.location.search}`);
  const zhaoPrefix = /\/admin\//.test(window.location.pathname) ? '../' : '';
  return `${zhaoPrefix}login.html?redirect=${zhaoRedirect}`;
}

/** 需要登录的操作：未登录时跳转登录页并带上回跳地址 */
function zhaoRequireLogin() {
  if (zhaoIsLogin()) {
    return true;
  }
  zhaoToast('请先登录后再操作', 'error');
  setTimeout(() => {
    window.location.href = zhaoLoginUrl();
  }, 600);
  return false;
}

/* ============================================================
   二、统一请求封装
   ============================================================ */

/** 把参数对象序列化为查询串（自动跳过空值） */
function zhaoQueryString(zhaoParams = {}) {
  return Object.keys(zhaoParams)
    .filter((zhaoKey) => zhaoParams[zhaoKey] !== undefined && zhaoParams[zhaoKey] !== null && zhaoParams[zhaoKey] !== '')
    .map((zhaoKey) => `${encodeURIComponent(zhaoKey)}=${encodeURIComponent(zhaoParams[zhaoKey])}`)
    .join('&');
}

/**
 * 统一请求方法
 * @param {string} zhaoPath 接口路径，如 /api/movies/list?page=1
 * @param {object} zhaoOptions method / body / timeout / fallback / silent401
 * @returns {Promise<any>} 直接返回后端 data 字段；请求失败且提供 fallback 时返回静态演示数据
 */
async function zhaoRequest(zhaoPath, zhaoOptions = {}) {
  const {
    method = 'GET',
    body = null,
    timeout = 6000,
    fallback = null,
    silent401 = false
  } = zhaoOptions;

  const zhaoHeaders = {};
  const zhaoToken = zhaoGetToken();
  if (zhaoToken) {
    zhaoHeaders.Authorization = `Bearer ${zhaoToken}`;
  }
  if (body) {
    zhaoHeaders['Content-Type'] = 'application/json';
  }

  const zhaoController = new AbortController();
  const zhaoTimer = setTimeout(() => zhaoController.abort(), timeout);

  try {
    const zhaoResponse = await fetch(`${ZHAO_API_BASE}${zhaoPath}`, {
      method,
      headers: zhaoHeaders,
      body: body ? JSON.stringify(body) : undefined,
      signal: zhaoController.signal
    });
    const zhaoPayload = await zhaoResponse.json();

    if (zhaoResponse.status === 401 || zhaoPayload.code === 401) {
      zhaoClearAuth();
      if (!silent401 && !/login\.html|register\.html/.test(window.location.pathname)) {
        zhaoToast('登录已失效，请重新登录', 'error');
        setTimeout(() => {
          window.location.href = zhaoLoginUrl();
        }, 700);
      }
      const zhaoAuthError = new Error(zhaoPayload.message || '未登录或登录已失效');
      zhaoAuthError.code = 401;
      throw zhaoAuthError;
    }

    if (zhaoPayload.code !== 0) {
      const zhaoBizError = new Error(zhaoPayload.message || '请求失败');
      zhaoBizError.code = zhaoPayload.code;
      throw zhaoBizError;
    }
    return zhaoPayload.data;
  } catch (zhaoError) {
    if (zhaoError.code === 401) {
      throw zhaoError;
    }
    // 后端不可用（如纯静态托管、未启动服务）时回退到 data/*.json 演示数据
    if (typeof fallback === 'function') {
      return fallback();
    }
    if (!zhaoError.code || zhaoError.name === 'AbortError' || zhaoError instanceof TypeError) {
      throw new Error('服务暂不可用，请确认后端已启动后重试');
    }
    throw zhaoError;
  } finally {
    clearTimeout(zhaoTimer);
  }
}

/* ============================================================
   三、静态演示数据回退（Netlify 等纯静态托管时使用）
   ============================================================ */
const ZHAO_STATIC_CACHE = new Map();

/** 读取 data 目录下的静态 JSON（带内存缓存） */
async function zhaoLoadStatic(zhaoName) {
  if (ZHAO_STATIC_CACHE.has(zhaoName)) {
    return ZHAO_STATIC_CACHE.get(zhaoName);
  }
  const zhaoResponse = await fetch(`data/${zhaoName}.json`, { cache: 'no-cache' });
  if (!zhaoResponse.ok) {
    throw new Error(`静态数据 data/${zhaoName}.json 加载失败`);
  }
  const zhaoJson = await zhaoResponse.json();
  ZHAO_STATIC_CACHE.set(zhaoName, zhaoJson);
  return zhaoJson;
}

/** 静态分页助手 */
function zhaoStaticPage(zhaoList, zhaoPage, zhaoSize) {
  const zhaoTotal = zhaoList.length;
  const zhaoStart = (zhaoPage - 1) * zhaoSize;
  return { total: zhaoTotal, page: zhaoPage, size: zhaoSize, list: zhaoList.slice(zhaoStart, zhaoStart + zhaoSize) };
}

/** 电影列表静态回退：支持分类筛选、排序与分页 */
async function zhaoStaticMovieList(zhaoParams = {}) {
  const zhaoData = await zhaoLoadStatic('movies');
  const zhaoPage = Number(zhaoParams.page) || 1;
  const zhaoSize = Number(zhaoParams.size) || 8;
  const zhaoGenre = (zhaoParams.genre || '').trim();
  const zhaoRegion = (zhaoParams.region || '').trim();
  const zhaoSorter = {
    latest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
    rating: (a, b) => b.rating - a.rating,
    hot: (a, b) => b.rating_count - a.rating_count,
    cold: (a, b) => a.rating_count - b.rating_count || b.rating - a.rating
  };
  let zhaoList = zhaoData.list.slice();
  if (zhaoGenre) {
    zhaoList = zhaoList.filter((zhaoItem) => String(zhaoItem.genres).includes(zhaoGenre));
  }
  if (zhaoRegion) {
    const zhaoRegionMap = {
      华语: ['中国', '香港', '台湾'],
      欧美: ['美国', '英国', '法国', '德国', '意大利'],
      韩国: ['韩国'],
      日本: ['日本']
    };
    const zhaoRegions = zhaoRegionMap[zhaoRegion] || [zhaoRegion];
    zhaoList = zhaoList.filter((zhaoItem) => zhaoRegions.some((zhaoName) => String(zhaoItem.region).includes(zhaoName)));
  }
  zhaoList.sort(zhaoSorter[zhaoParams.sort] || zhaoSorter.latest);
  return zhaoStaticPage(zhaoList, zhaoPage, zhaoSize);
}

/** 图书列表静态回退 */
async function zhaoStaticBookList(zhaoParams = {}) {
  const zhaoData = await zhaoLoadStatic('books');
  const zhaoPage = Number(zhaoParams.page) || 1;
  const zhaoSize = Number(zhaoParams.size) || 8;
  const zhaoSorter = {
    latest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
    rating: (a, b) => b.rating - a.rating,
    hot: (a, b) => b.rating_count - a.rating_count
  };
  const zhaoList = zhaoData.list.slice().sort(zhaoSorter[zhaoParams.sort] || zhaoSorter.latest);
  return zhaoStaticPage(zhaoList, zhaoPage, zhaoSize);
}

/** 电影 / 图书详情静态回退（含关联推荐） */
async function zhaoStaticDetail(zhaoType, zhaoId) {
  const zhaoData = await zhaoLoadStatic(zhaoType === 'movie' ? 'movies' : 'books');
  const zhaoKey = zhaoType === 'movie' ? 'movie_id' : 'book_id';
  const zhaoItem = zhaoData.list.find((zhaoRow) => Number(zhaoRow[zhaoKey]) === Number(zhaoId));
  if (!zhaoItem) {
    throw new Error('条目不存在');
  }
  let zhaoReviewCount = 0;
  try {
    const zhaoReviews = await zhaoLoadStatic('reviews');
    zhaoReviewCount = zhaoReviews.list.filter((zhaoRow) => zhaoRow.type === zhaoType && Number(zhaoRow.item_id) === Number(zhaoId)).length;
  } catch (zhaoError) {
    zhaoReviewCount = 0;
  }
  const zhaoPrimary = zhaoType === 'movie' ? String(zhaoItem.genres || '').split('/')[0].trim() : '';
  const zhaoRelated = zhaoData.list
    .filter((zhaoRow) => Number(zhaoRow[zhaoKey]) !== Number(zhaoId) && (zhaoType === 'movie'
      ? String(zhaoRow.genres || '').includes(zhaoPrimary)
      : zhaoRow.author === zhaoItem.author || zhaoRow.publisher === zhaoItem.publisher))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);
  if (zhaoRelated.length < 6) {
    const zhaoPicked = new Set(zhaoRelated.map((zhaoRow) => Number(zhaoRow[zhaoKey])));
    zhaoData.list
      .filter((zhaoRow) => Number(zhaoRow[zhaoKey]) !== Number(zhaoId) && !zhaoPicked.has(Number(zhaoRow[zhaoKey])))
      .sort((a, b) => b.rating - a.rating)
      .forEach((zhaoRow) => {
        if (zhaoRelated.length < 6) {
          zhaoRelated.push(zhaoRow);
        }
      });
  }
  return { ...zhaoItem, review_count: zhaoReviewCount, favorite_count: 0, related: zhaoRelated };
}

/** 短评分页静态回退 */
async function zhaoStaticReviewList(zhaoParams = {}) {
  const zhaoData = await zhaoLoadStatic('reviews');
  const zhaoType = zhaoParams.type === 'book' ? 'book' : 'movie';
  const zhaoList = zhaoData.list.filter((zhaoRow) => zhaoRow.type === zhaoType && Number(zhaoRow.item_id) === Number(zhaoParams.id));
  const zhaoPage = Number(zhaoParams.page) || 1;
  const zhaoSize = Number(zhaoParams.size) || 5;
  const zhaoAvg = zhaoList.length
    ? Number((zhaoList.reduce((zhaoSum, zhaoRow) => zhaoSum + Number(zhaoRow.score), 0) / zhaoList.length).toFixed(1))
    : 0;
  return { ...zhaoStaticPage(zhaoList, zhaoPage, zhaoSize), avg_score: zhaoAvg };
}

/** 评分分布静态回退：从 data/reviews.json 现算 5→1 星人数与占比 */
async function zhaoStaticReviewStats(zhaoParams = {}) {
  const zhaoData = await zhaoLoadStatic('reviews');
  const zhaoType = zhaoParams.type === 'book' ? 'book' : 'movie';
  const zhaoList = zhaoData.list.filter((zhaoRow) => zhaoRow.type === zhaoType && Number(zhaoRow.item_id) === Number(zhaoParams.id));
  const zhaoTotal = zhaoList.length;
  const zhaoSum = zhaoList.reduce((zhaoSumValue, zhaoRow) => zhaoSumValue + Number(zhaoRow.score), 0);
  const zhaoDist = [5, 4, 3, 2, 1].map((zhaoScore) => {
    const zhaoCount = zhaoList.filter((zhaoRow) => Number(zhaoRow.score) === zhaoScore).length;
    return { score: zhaoScore, count: zhaoCount, percent: zhaoTotal ? Number(((zhaoCount * 100) / zhaoTotal).toFixed(1)) : 0 };
  });
  return { total: zhaoTotal, avg_score: zhaoTotal ? Number((zhaoSum / zhaoTotal).toFixed(1)) : 0, dist: zhaoDist };
}

/** 友邻广播静态回退：把 data/reviews.json 拼成活动流，标题与封面从电影 / 图书静态数据里取 */
async function zhaoStaticFeed(zhaoParams = {}) {
  const [zhaoReviews, zhaoMovies, zhaoBooks] = await Promise.all([
    zhaoLoadStatic('reviews'),
    zhaoLoadStatic('movies'),
    zhaoLoadStatic('books')
  ]);
  const zhaoMovieMap = new Map(zhaoMovies.list.map((zhaoRow) => [Number(zhaoRow.movie_id), zhaoRow]));
  const zhaoBookMap = new Map(zhaoBooks.list.map((zhaoRow) => [Number(zhaoRow.book_id), zhaoRow]));
  const zhaoList = zhaoReviews.list
    .map((zhaoRow) => {
      const zhaoItem = (zhaoRow.type === 'book' ? zhaoBookMap : zhaoMovieMap).get(Number(zhaoRow.item_id)) || {};
      return {
        kind: 'review',
        id: zhaoRow.review_id,
        created_at: zhaoRow.created_at,
        score: zhaoRow.score,
        content: zhaoRow.content,
        status: '',
        user_id: zhaoRow.user_id,
        nickname: zhaoRow.nickname,
        avatar: zhaoRow.avatar,
        item_type: zhaoRow.type,
        item_id: zhaoRow.item_id,
        title: zhaoItem.title || '',
        cover: zhaoItem.cover || ''
      };
    })
    .sort((zhaoA, zhaoB) => String(zhaoB.created_at).localeCompare(String(zhaoA.created_at)));
  return zhaoStaticPage(zhaoList, Number(zhaoParams.page) || 1, Number(zhaoParams.size) || 8);
}

/* ============================================================
   四、接口调用集合（页面脚本只调用 zhaoApi，不直接写 fetch）
   ============================================================ */
const zhaoApi = {
  movies: {
    list(zhaoParams = {}) {
      return zhaoRequest(`/api/movies/list?${zhaoQueryString(zhaoParams)}`, {
        fallback: () => zhaoStaticMovieList(zhaoParams)
      });
    },
    hot(zhaoLimit = 8) {
      return zhaoRequest(`/api/movies/hot?limit=${zhaoLimit}`, {
        fallback: async () => {
          const zhaoData = await zhaoLoadStatic('movies');
          return { list: zhaoData.list.slice().sort((a, b) => b.rating - a.rating).slice(0, zhaoLimit) };
        }
      });
    },
    genres() {
      return zhaoRequest('/api/movies/genres', {
        fallback: async () => {
          const zhaoData = await zhaoLoadStatic('movies');
          const zhaoCounter = new Map();
          zhaoData.list.forEach((zhaoRow) => {
            String(zhaoRow.genres || '').split('/').forEach((zhaoName) => {
              const zhaoGenre = zhaoName.trim();
              if (zhaoGenre) {
                zhaoCounter.set(zhaoGenre, (zhaoCounter.get(zhaoGenre) || 0) + 1);
              }
            });
          });
          return {
            list: [...zhaoCounter.entries()]
              .map(([name, count]) => ({ name, count }))
              .sort((a, b) => b.count - a.count)
          };
        }
      });
    },
    detail(zhaoId) {
      return zhaoRequest(`/api/movies/detail?id=${zhaoId}`, {
        fallback: () => zhaoStaticDetail('movie', zhaoId)
      });
    },
    search(zhaoParams = {}) {
      return zhaoRequest(`/api/movies/search?${zhaoQueryString(zhaoParams)}`, {
        fallback: async () => {
          const zhaoData = await zhaoLoadStatic('movies');
          const zhaoKeyword = String(zhaoParams.kw || '').trim();
          const zhaoMatched = zhaoData.list.filter((zhaoRow) =>
            [zhaoRow.title, zhaoRow.director, zhaoRow.actors, zhaoRow.genres].some((zhaoField) => String(zhaoField || '').includes(zhaoKeyword))
          );
          return { ...zhaoStaticPage(zhaoMatched, Number(zhaoParams.page) || 1, Number(zhaoParams.size) || 8), keyword: zhaoKeyword };
        }
      });
    }
  },
  books: {
    list(zhaoParams = {}) {
      return zhaoRequest(`/api/books/list?${zhaoQueryString(zhaoParams)}`, {
        fallback: () => zhaoStaticBookList(zhaoParams)
      });
    },
    hot(zhaoLimit = 6) {
      return zhaoRequest(`/api/books/hot?limit=${zhaoLimit}`, {
        fallback: async () => {
          const zhaoData = await zhaoLoadStatic('books');
          return { list: zhaoData.list.slice().sort((a, b) => b.rating - a.rating).slice(0, zhaoLimit) };
        }
      });
    },
    detail(zhaoId) {
      return zhaoRequest(`/api/books/detail?id=${zhaoId}`, {
        fallback: () => zhaoStaticDetail('book', zhaoId)
      });
    },
    search(zhaoParams = {}) {
      return zhaoRequest(`/api/books/search?${zhaoQueryString(zhaoParams)}`, {
        fallback: async () => {
          const zhaoData = await zhaoLoadStatic('books');
          const zhaoKeyword = String(zhaoParams.kw || '').trim();
          const zhaoMatched = zhaoData.list.filter((zhaoRow) =>
            [zhaoRow.title, zhaoRow.author, zhaoRow.publisher].some((zhaoField) => String(zhaoField || '').includes(zhaoKeyword))
          );
          return { ...zhaoStaticPage(zhaoMatched, Number(zhaoParams.page) || 1, Number(zhaoParams.size) || 8), keyword: zhaoKeyword };
        }
      });
    }
  },
  user: {
    captcha() {
      return zhaoRequest('/api/user/captcha');
    },
    login(zhaoBody) {
      return zhaoRequest('/api/user/login', { method: 'POST', body: zhaoBody, silent401: true });
    },
    register(zhaoBody) {
      return zhaoRequest('/api/user/register', { method: 'POST', body: zhaoBody });
    },
    info() {
      return zhaoRequest('/api/user/info', { silent401: true });
    },
    updateProfile(zhaoBody) {
      return zhaoRequest('/api/user/info', { method: 'PUT', body: zhaoBody });
    }
  },
  favorite: {
    list(zhaoParams = {}) {
      return zhaoRequest(`/api/favorite/list?${zhaoQueryString(zhaoParams)}`);
    },
    check(zhaoId, zhaoType = 'movie') {
      return zhaoRequest(`/api/favorite/check?type=${zhaoType}&id=${zhaoId}`, {
        silent401: true,
        fallback: async () => ({ favorited: false, login: false })
      });
    },
    toggle(zhaoId, zhaoType = 'movie') {
      return zhaoRequest('/api/favorite/toggle', { method: 'POST', body: { id: zhaoId, type: zhaoType } });
    }
  },
  reviews: {
    list(zhaoParams = {}) {
      return zhaoRequest(`/api/review/list?${zhaoQueryString(zhaoParams)}`, {
        fallback: () => zhaoStaticReviewList(zhaoParams)
      });
    },
    stats(zhaoParams = {}) {
      return zhaoRequest(`/api/review/stats?${zhaoQueryString(zhaoParams)}`, {
        fallback: () => zhaoStaticReviewStats(zhaoParams)
      });
    },
    useful(zhaoId) {
      return zhaoRequest('/api/review/useful', { method: 'POST', body: { id: zhaoId } });
    },
    my(zhaoParams = {}) {
      return zhaoRequest(`/api/review/my?${zhaoQueryString(zhaoParams)}`);
    },
    add(zhaoBody) {
      return zhaoRequest('/api/review/add', { method: 'POST', body: zhaoBody });
    },
    remove(zhaoId) {
      return zhaoRequest(`/api/review/delete?id=${zhaoId}`, { method: 'DELETE' });
    }
  },
  mark: {
    status(zhaoId, zhaoType = 'movie') {
      return zhaoRequest(`/api/mark/status?type=${zhaoType}&id=${zhaoId}`, {
        silent401: true,
        fallback: async () => ({ status: '', login: false })
      });
    },
    set(zhaoId, zhaoType = 'movie', zhaoStatus = 'done') {
      return zhaoRequest('/api/mark/set', { method: 'POST', body: { id: zhaoId, type: zhaoType, status: zhaoStatus } });
    }
  },
  feed: {
    list(zhaoParams = {}) {
      return zhaoRequest(`/api/feed/list?${zhaoQueryString(zhaoParams)}`, {
        fallback: () => zhaoStaticFeed(zhaoParams)
      });
    }
  },
  chat: {
    models() {
      return zhaoRequest('/api/chat/models');
    },
    ask(zhaoBody) {
      return zhaoRequest('/api/chat/ai', { method: 'POST', timeout: 60000, body: zhaoBody });
    }
  },
  kb: {
    list() {
      return zhaoRequest('/api/kb/list');
    },
    upload(zhaoBody) {
      return zhaoRequest('/api/kb/upload', { method: 'POST', timeout: 90000, body: zhaoBody });
    },
    remove(zhaoId) {
      return zhaoRequest(`/api/kb/file/${zhaoId}`, { method: 'DELETE' });
    },
    ask(zhaoBody) {
      return zhaoRequest('/api/kb/ask', { method: 'POST', timeout: 60000, body: zhaoBody });
    }
  }
};

/* ============================================================
   五、通用格式化工具
   ============================================================ */

/** HTML 转义，防止动态内容破坏结构 */
function zhaoEscape(zhaoValue) {
  return String(zhaoValue === undefined || zhaoValue === null ? '' : zhaoValue)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 评分转五角星（四舍五入到半星，简化为整星 + 灰色实心） */
function zhaoStars(zhaoRating) {
  const zhaoFull = Math.round(Number(zhaoRating) / 2);
  let zhaoHtml = '';
  for (let zhaoIndex = 0; zhaoIndex < 5; zhaoIndex += 1) {
    zhaoHtml += `<span${zhaoIndex < zhaoFull ? '' : ' class="is_off"'}>★</span>`;
  }
  return zhaoHtml;
}

/** 大数字格式化：12345 → 1.2万 */
function zhaoFormatCount(zhaoNumber) {
  const zhaoValue = Number(zhaoNumber) || 0;
  if (zhaoValue >= 10000) {
    return `${(zhaoValue / 10000).toFixed(1)}万`;
  }
  return String(zhaoValue);
}

/** 获取 URL 查询参数 */
function zhaoQuery(zhaoName) {
  return new URLSearchParams(window.location.search).get(zhaoName) || '';
}

/** 日期格式化：只保留年月日 */
function zhaoFormatDate(zhaoValue) {
  return String(zhaoValue || '').slice(0, 10);
}

/** 相对时间：刚刚 / x 分钟前 / x 小时前 / x 天前，超过 7 天显示日期 */
function zhaoTimeAgo(zhaoValue) {
  const zhaoTime = new Date(String(zhaoValue || '').replace(/-/g, '/')).getTime();
  if (!zhaoTime) {
    return '';
  }
  const zhaoDiff = Date.now() - zhaoTime;
  if (zhaoDiff < 60 * 1000) {
    return '刚刚';
  }
  if (zhaoDiff < 60 * 60 * 1000) {
    return `${Math.floor(zhaoDiff / 60000)} 分钟前`;
  }
  if (zhaoDiff < 24 * 60 * 60 * 1000) {
    return `${Math.floor(zhaoDiff / 3600000)} 小时前`;
  }
  if (zhaoDiff < 7 * 24 * 60 * 60 * 1000) {
    return `${Math.floor(zhaoDiff / 86400000)} 天前`;
  }
  return zhaoFormatDate(zhaoValue);
}

/** 平滑滚动到指定容器（用于翻页后回到列表顶部） */
function zhaoSmoothTo(zhaoSelector) {
  const zhaoNode = document.querySelector(zhaoSelector);
  if (!zhaoNode) {
    return;
  }
  window.scrollTo({ top: zhaoNode.getBoundingClientRect().top + window.scrollY - 88, behavior: 'smooth' });
}

/**
 * 渲染分页按钮
 * @param {string} zhaoHostSelector 分页容器选择器
 * @param {{total:number,page:number,size:number}} zhaoData 分页数据
 * @param {(zhaoPage:number)=>void} zhaoOnChange 翻页回调
 */
function zhaoRenderPagination(zhaoHostSelector, zhaoData, zhaoOnChange) {
  const zhaoHost = typeof zhaoHostSelector === 'string' ? document.querySelector(zhaoHostSelector) : zhaoHostSelector;
  if (!zhaoHost) {
    return;
  }
  const zhaoTotal = Number(zhaoData.total) || 0;
  const zhaoSize = Number(zhaoData.size) || 8;
  const zhaoPage = Number(zhaoData.page) || 1;
  const zhaoPages = Math.max(1, Math.ceil(zhaoTotal / zhaoSize));
  if (zhaoPages <= 1) {
    zhaoHost.innerHTML = '';
    return;
  }

  const zhaoParts = [];
  zhaoParts.push(`<button class="zhao_page_btn" type="button" data-page="${zhaoPage - 1}"${zhaoPage === 1 ? ' disabled' : ''}>上一页</button>`);
  const zhaoNumbers = [...new Set([1, zhaoPages, zhaoPage - 2, zhaoPage - 1, zhaoPage, zhaoPage + 1, zhaoPage + 2])]
    .filter((zhaoNumber) => zhaoNumber >= 1 && zhaoNumber <= zhaoPages)
    .sort((a, b) => a - b);
  let zhaoLast = 0;
  zhaoNumbers.forEach((zhaoNumber) => {
    if (zhaoLast && zhaoNumber - zhaoLast > 1) {
      zhaoParts.push('<span class="zhao_page_gap">…</span>');
    }
    zhaoParts.push(`<button class="zhao_page_btn${zhaoNumber === zhaoPage ? ' is_active' : ''}" type="button" data-page="${zhaoNumber}">${zhaoNumber}</button>`);
    zhaoLast = zhaoNumber;
  });
  zhaoParts.push(`<button class="zhao_page_btn" type="button" data-page="${zhaoPage + 1}"${zhaoPage === zhaoPages ? ' disabled' : ''}>下一页</button>`);
  zhaoHost.innerHTML = zhaoParts.join('');

  zhaoHost.querySelectorAll('[data-page]').forEach((zhaoBtn) => {
    zhaoBtn.addEventListener('click', () => {
      if (zhaoBtn.disabled) {
        return;
      }
      const zhaoTarget = Number(zhaoBtn.dataset.page);
      if (zhaoTarget !== zhaoPage) {
        zhaoOnChange(zhaoTarget);
      }
    });
  });
}

/** 轻提示 */
function zhaoToast(zhaoMessage, zhaoType = 'success') {
  let zhaoBox = document.getElementById('zhao_toast');
  if (!zhaoBox) {
    zhaoBox = document.createElement('div');
    zhaoBox.id = 'zhao_toast';
    zhaoBox.className = 'zhao_toast';
    document.body.appendChild(zhaoBox);
  }
  zhaoBox.textContent = zhaoMessage;
  zhaoBox.className = `zhao_toast is_show${zhaoType === 'error' ? ' is_error' : ''}`;
  clearTimeout(zhaoBox.zhaoTimer);
  zhaoBox.zhaoTimer = setTimeout(() => {
    zhaoBox.className = 'zhao_toast';
  }, 2200);
}

/* ============================================================
   六、自定义 SVG 图标 sprite（<symbol> + <use>）
   ============================================================ */
const ZHAO_ICON_SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">
  <symbol id="zhao-icon-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="11" cy="11" r="7"></circle><path d="M16.6 16.6 21 21"></path>
  </symbol>
  <symbol id="zhao-icon-star" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.2 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.4l5.9-.8z"></path>
  </symbol>
  <symbol id="zhao-icon-play" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.2v13.6L19.5 12z"></path>
  </symbol>
  <symbol id="zhao-icon-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 3.2C19.5 15.4 12 20 12 20z"></path>
  </symbol>
  <symbol id="zhao-icon-arrow-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M15 5l-7 7 7 7"></path>
  </symbol>
  <symbol id="zhao-icon-arrow-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 5l7 7-7 7"></path>
  </symbol>
  <symbol id="zhao-icon-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path>
  </symbol>
  <symbol id="zhao-icon-chevron-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M9 6l6 6-6 6"></path>
  </symbol>
  <symbol id="zhao-icon-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="12" cy="8.5" r="3.8"></circle><path d="M4.5 20a7.5 7.5 0 0 1 15 0"></path>
  </symbol>
  <symbol id="zhao-icon-film" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M7 4v16M17 4v16M3 12h18M3 8h4M3 16h4M17 8h4M17 16h4"></path>
  </symbol>
  <symbol id="zhao-icon-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"></path><path d="M8 7h8M8 11h6"></path>
  </symbol>
  <symbol id="zhao-icon-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path>
  </symbol>
  <symbol id="zhao-icon-location" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M12 21s6.5-5.7 6.5-10.5A6.5 6.5 0 0 0 5.5 10.5C5.5 15.3 12 21 12 21z"></path><circle cx="12" cy="10.5" r="2.4"></circle>
  </symbol>
  <symbol id="zhao-icon-logout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"></path><path d="M9 8l-4 4 4 4M5 12h9"></path>
  </symbol>
  <symbol id="zhao-icon-grid" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.4"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"></rect>
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.4"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"></rect>
  </symbol>
  <symbol id="zhao-icon-message" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="M20 15.5a2 2 0 0 1-2 2H8l-4 3.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"></path><path d="M8 9h8M8 13h5"></path>
  </symbol>
  <symbol id="zhao-icon-edit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 20h4L20 8l-4-4L4 16z"></path><path d="M13.5 6.5l4 4"></path>
  </symbol>
  <symbol id="zhao-icon-refresh" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20.5 12a8.5 8.5 0 1 1-3-6.5"></path><path d="M20.5 3.5V9H15"></path>
  </symbol>
  <symbol id="zhao-icon-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <path d="M12 5v14M5 12h14"></path>
  </symbol>
  <symbol id="zhao-icon-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
    <rect x="2.5" y="5" width="19" height="14" rx="2"></rect><path d="M3.4 6.2 12 12.6l8.6-6.4"></path>
  </symbol>
</svg>`;

/** 注入图标 sprite（每个页面只需一次） */
function zhaoInjectSprite() {
  if (document.getElementById('zhao_icon_sprite')) {
    return;
  }
  const zhaoSprite = document.createElement('div');
  zhaoSprite.id = 'zhao_icon_sprite';
  zhaoSprite.innerHTML = ZHAO_ICON_SPRITE;
  document.body.insertBefore(zhaoSprite, document.body.firstChild);
}

/** 生成 <use> 图标字符串 */
function zhaoIcon(zhaoName, zhaoClass = '') {
  return `<svg class="zhao_icon ${zhaoClass}" aria-hidden="true"><use href="#zhao-icon-${zhaoName}"></use></svg>`;
}

/* ============================================================
   七、页头 / 页脚渲染
   ============================================================ */
const ZHAO_NAV_ITEMS = [
  { key: 'index', text: '首页', href: 'index.html' },
  { key: 'book', text: '读书', href: 'book.html' },
  { key: 'movie', text: '电影', href: 'movie.html' },
  { key: 'music', text: '音乐', href: 'music.html' },
  { key: 'city', text: '同城', href: 'city.html' },
  { key: 'group', text: '小组', href: 'group.html' },
  { key: 'ai', text: 'AI 助手', href: 'ai.html' },
  { key: 'about', text: '关于', href: 'about.html' }
];

/** 渲染页头（根据登录态切换用户区） */
function zhaoRenderHeader() {
  const zhaoHost = document.getElementById('zhao_header');
  if (!zhaoHost) {
    return;
  }

  const zhaoIsHomePage = ZHAO_PAGE === 'home';
  const zhaoIsBookPage = ZHAO_PAGE === 'book';
  const zhaoIsMoviePage = ['movie', 'movie-detail'].includes(ZHAO_PAGE);
  const zhaoIsMusicPage = ZHAO_PAGE === 'music';
  const zhaoIsPodcastPage = ZHAO_PAGE === 'podcast';
  const zhaoIsGamePage = ZHAO_PAGE === 'game';
  const zhaoIsCityPage = ZHAO_PAGE === 'city';
  const zhaoIsGroupPage = ZHAO_PAGE === 'group';
  // 豆品频道自带二级导航，页头只保留顶部深色工具条
  const zhaoIsShopPage = ZHAO_PAGE === 'shop';
  const zhaoHomeNavItems = [
    { key: 'home', text: '首页', href: 'home.html' },
    { key: 'profile', text: '我的豆瓣', href: 'profile.html' },
    { key: 'discover', text: '浏览发现', href: 'movie.html' },
    { key: 'topics', text: '话题广场', href: 'group.html' }
  ];
  const zhaoBookNavItems = [
    { key: 'my-book', text: '我读', href: 'profile.html' },
    { key: 'feed', text: '动态', href: 'home.html' },
    { key: 'guess', text: '豆瓣猜', href: 'book.html?sort=hot' },
    { key: 'categories', text: '分类浏览', href: '#zhao_book_categories' },
    { key: 'cart', text: '购书单', href: 'profile.html#favorite' },
    { key: 'ebook', text: '电子图书', href: 'search.html?kw=电子图书&type=book' },
    { key: 'annual', text: '2026年度榜单', href: 'book.html?sort=rating' },
    { key: 'report', text: '2025年度报告', href: 'book.html?sort=latest' }
  ];
  const zhaoMovieNavItems = [
    { key: 'mine', text: '我看', href: 'profile.html' },
    { key: 'news', text: '影讯&购票', href: 'explore.html?sort=latest' },
    { key: 'choose', text: '选电影', href: 'explore.html' },
    { key: 'tv', text: '选剧集', href: 'movie.html#zhao_tv_section' },
    { key: 'rank', text: '排行榜', href: 'movie.html#zhao_movie_rank' },
    { key: 'reviews', text: '影评', href: 'movie.html#zhao_movie_reviews' },
    { key: 'annual', text: '2025年度榜单', href: 'explore.html?sort=rating' },
    { key: 'report', text: '2025年度报告', href: 'profile.html' }
  ];
  const zhaoMusicNavItems = [
    { key: 'artists', text: '音乐人', href: 'music.html#zhao_music_artists' },
    { key: 'rank', text: '排行榜', href: 'music.html#zhao_music_albums' },
    { key: 'categories', text: '分类浏览', href: 'music.html#zhao_music_categories' },
    { key: 'reviews', text: '乐评', href: 'search.html?kw=音乐' },
    { key: 'fm', text: '豆瓣FM', href: 'fm.html' },
    { key: 'playlist', text: '歌单', href: 'music.html#zhao_music_top250' },
    { key: 'annual', text: '2025年度榜单', href: 'music.html#zhao_music_top250' }
  ];
  const zhaoGameNavItems = [
    { key: 'my-game', text: '我玩', href: 'profile.html' },
    { key: 'discover', text: '发现', href: 'game.html' },
    { key: 'hot', text: '热门', href: 'game.html#zhao_game_hot' },
    { key: 'top', text: '高分', href: 'game.html#zhao_game_top' }
  ];
  const zhaoCurrentNavItems = zhaoIsHomePage ? zhaoHomeNavItems : (zhaoIsBookPage ? zhaoBookNavItems : (zhaoIsMoviePage ? zhaoMovieNavItems : (zhaoIsMusicPage ? zhaoMusicNavItems : (zhaoIsGamePage ? zhaoGameNavItems : ZHAO_NAV_ITEMS))));
  const zhaoNavHtml = zhaoCurrentNavItems.map((zhaoItem) => {
    const zhaoActive = zhaoItem.key === ZHAO_PAGE ? ' is_active' : '';
    return `<a class="zhao_nav_link${zhaoActive}" href="${zhaoItem.href}">${zhaoItem.text}</a>`;
  }).join('');

  // 顶部深色工具条：按豆瓣原站顺序展示频道标题，未单独建站的频道复用现有演示页面
  const ZHAO_TOPBAR_ITEMS = [
    { key: 'book', text: '读书', href: 'book.html' },
    { key: 'movie', text: '电影', href: 'movie.html' },
    { key: 'music', text: '音乐', href: 'music.html' },
    { key: 'podcast', text: '播客', href: 'podcast.html' },
    { key: 'game', text: '游戏', href: 'game.html' },
    { key: 'city', text: '同城', href: 'city.html' },
    { key: 'group', text: '小组', href: 'group.html' },
    { key: 'read', text: '阅读', href: 'read.html' },
    { key: 'fm', text: 'FM', href: 'fm.html' },
    { key: 'time', text: '时间', href: 'time.html' },
    { key: 'shop', text: '豆品', href: 'market.html' }
  ];
  const zhaoTopbarHtml = ZHAO_TOPBAR_ITEMS.map((zhaoItem) => {
    const zhaoActive = zhaoItem.key === ZHAO_PAGE ? ' class="is_active"' : '';
    return `<a${zhaoActive} href="${zhaoItem.href}">${zhaoItem.text}</a>`;
  }).join('');

  const zhaoUser = zhaoGetUser();
  let zhaoUserHtml = '';
  if (zhaoIsLogin() && zhaoUser) {
    const zhaoAvatar = zhaoEscape(zhaoUser.avatar || 'images/avatar/avatar-default.svg');
    const zhaoAdminEntry = zhaoUser.role === 'admin'
      ? `<a href="admin/dashboard.html">${zhaoIcon('grid')}后台管理</a>`
      : '';
    zhaoUserHtml = `
      <div class="zhao_user_dropdown" id="zhao_user_dropdown">
        <button class="zhao_user_trigger" type="button" aria-label="用户菜单">
          <img class="zhao_user_avatar" src="${zhaoAvatar}" alt="${zhaoEscape(zhaoUser.nickname)}">
          <span class="zhao_user_name">${zhaoEscape(zhaoUser.nickname)}</span>
        </button>
        <div class="zhao_user_menu">
          <a href="profile.html">${zhaoIcon('user')}个人中心</a>
          <a href="profile.html#favorite">${zhaoIcon('heart')}我的收藏</a>
          ${zhaoAdminEntry}
          <button type="button" id="zhao_logout_btn">${zhaoIcon('logout')}退出登录</button>
        </div>
      </div>`;
  } else {
    zhaoUserHtml = `
      <a class="zhao_user_link" href="login.html">登录</a>
      <a class="zhao_user_link is_primary" href="register.html">注册</a>`;
  }

  // 各频道页头共享同一骨架，只替换 logo、搜索框、榜单入口和频道导航
  const zhaoLogoHtml = zhaoIsHomePage ? `
    <a class="zhao_logo" href="home.html" aria-label="豆瓣主站首页">
      <span class="zhao_logo_text zhao_home_logo_text"><b>豆瓣</b><span>douban</span></span>
    </a>` : (zhaoIsBookPage ? `
    <a class="zhao_logo" href="book.html" aria-label="豆瓣读书首页">
      <span class="zhao_logo_text zhao_book_logo_text">豆瓣读书</span>
    </a>` : (zhaoIsMoviePage ? `
    <a class="zhao_logo" href="movie.html" aria-label="豆瓣电影首页">
      <span class="zhao_logo_text zhao_movie_logo_text">豆瓣电影</span>
    </a>` : (zhaoIsMusicPage ? `
    <a class="zhao_logo" href="music.html" aria-label="豆瓣音乐首页">
      <span class="zhao_logo_text zhao_music_logo_text">豆瓣音乐</span>
    </a>` : (zhaoIsPodcastPage ? `
    <a class="zhao_logo" href="podcast.html" aria-label="豆瓣播客首页">
      <span class="zhao_logo_text zhao_podcast_logo_text">豆瓣播客</span>
    </a>` : (zhaoIsGamePage ? `
    <a class="zhao_logo" href="game.html" aria-label="豆瓣游戏首页">
      <span class="zhao_logo_text zhao_game_logo_text">豆瓣游戏</span>
    </a>` : (zhaoIsCityPage ? `
    <a class="zhao_logo" href="city.html" aria-label="豆瓣同城首页">
      <span class="zhao_logo_text zhao_city_logo_text">豆瓣同城</span>
    </a>
    <select class="zhao_city_select" id="zhao_city_select" aria-label="选择城市">
      <option value="辽阳">辽阳</option><option value="北京">北京</option><option value="上海">上海</option><option value="沈阳">沈阳</option>
    </select>
    <nav class="zhao_city_top_links" aria-label="同城频道导航"><a href="#zhao_city_hot">近期活动</a><a href="#zhao_city_organizers">主办方</a><a href="#zhao_city_section_drama">舞台剧</a><a href="profile.html">我的同城</a></nav>
    ` : (zhaoIsGroupPage ? `
    <a class="zhao_logo" href="group.html" aria-label="豆瓣小组首页"><span class="zhao_logo_text zhao_group_logo_text">豆瓣小组</span></a>
    <nav class="zhao_group_top_links" aria-label="小组频道导航"><a href="group.html">我的小组</a><a href="group.html?view=explore">讨论精选</a><a href="group.html?view=hot">热门小组</a></nav>
    ` : `
    <a class="zhao_logo" href="movie.html" aria-label="豆瓣电影首页">
      <span class="zhao_logo_mark">豆</span>
      <span class="zhao_logo_text"><b>豆瓣</b>电影</span>
    </a>`)))))));
  const zhaoSearchHtml = zhaoIsBookPage ? `
    <input type="hidden" name="type" value="book">
    <input type="search" name="kw" placeholder="书名、作者、ISBN" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsMoviePage ? `
    <input type="search" name="kw" placeholder="搜索电影、电视剧、综艺、影人" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsMusicPage ? `
    <input type="search" name="kw" placeholder="唱片名、表演者、条码、ISRC" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsPodcastPage ? `
    <input type="search" name="kw" placeholder="搜索播客节目" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsGamePage ? `
    <input type="search" name="kw" placeholder="搜索游戏" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsCityPage ? `
    <input type="search" name="kw" placeholder="活动 / 舞台剧 / 地点" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : (zhaoIsGroupPage ? `
    <input type="search" name="kw" placeholder="小组、讨论" autocomplete="off">
    <button class="zhao_search_submit" type="submit" aria-label="搜索">${zhaoIcon('search')}</button>` : `
    ${zhaoIcon('search')}
    <input type="search" name="kw" placeholder="${zhaoIsHomePage ? '搜索你感兴趣的内容和人' : '搜索电影、电视剧、影人'}" autocomplete="off">`))))));
  let zhaoPromoHtml = ZHAO_PAGE === 'movie' ? `
    <a class="zhao_header_promo zhao_movie_annual_promo" href="explore.html?sort=rating" aria-label="2025 豆瓣年度电影榜单">
      <img src="images/banner/annual-movie-2025.png" alt="2025 豆瓣年度电影榜单">
    </a>` : (zhaoIsHomePage || zhaoIsMoviePage || zhaoIsMusicPage || zhaoIsPodcastPage || zhaoIsGamePage || zhaoIsCityPage || zhaoIsGroupPage ? '' : (zhaoIsBookPage ? `
    <a class="zhao_header_promo zhao_book_promo" href="book.html?sort=rating" aria-label="2026 豆瓣年度读书榜单">
      <img src="images/banner/banner-bk-02.jpg" alt="2026 豆瓣年度读书榜单">
    </a>` : `
    <a class="zhao_header_promo" href="movie.html?sort=rating">${zhaoIcon('star')}2026 年度电影榜单</a>`));
  if (ZHAO_PAGE === 'music') {
    zhaoPromoHtml = `
    <a class="zhao_header_promo zhao_music_annual_promo" href="music.html?sort=rating#zhao_music_top250" aria-label="2025 豆瓣年度音乐榜单">
      <img src="images/banner/annual-music-2025.png" alt="2025 豆瓣年度音乐榜单">
    </a>`;
  }
  const zhaoNavbarHtml = zhaoIsHomePage || zhaoIsPodcastPage || zhaoIsCityPage || zhaoIsGroupPage ? '' : `
    <div class="zhao_navbar">
      <div class="zhao_container zhao_navbar_inner">
        <nav class="zhao_nav" aria-label="频道导航">${zhaoNavHtml}</nav>
      </div>
    </div>`;

  zhaoHost.innerHTML = `
    <div class="zhao_topbar">
      <div class="zhao_container zhao_topbar_inner">
        <div class="zhao_topbar_left">
          <a class="zhao_topbar_logo" href="home.html" aria-label="豆瓣主站首页">豆瓣</a>
          <nav class="zhao_topbar_links" aria-label="频道导航">${zhaoTopbarHtml}</nav>
        </div>
        <div class="zhao_topbar_right">${zhaoUserHtml}</div>
      </div>
    </div>
    ${zhaoIsShopPage || ZHAO_PAGE === 'time' ? '' : `<div class="zhao_header${zhaoIsHomePage ? ' is_home' : ''}${zhaoIsBookPage ? ' is_book' : ''}${zhaoIsMoviePage ? ' is_movie' : ''}${zhaoIsMusicPage ? ' is_music' : ''}${zhaoIsPodcastPage ? ' is_podcast' : ''}${zhaoIsGamePage ? ' is_game' : ''}${zhaoIsCityPage ? ' is_city' : ''}${zhaoIsGroupPage ? ' is_group' : ''}">
      <div class="zhao_container zhao_header_inner">
        ${zhaoLogoHtml}
        ${zhaoIsHomePage ? `<nav class="zhao_nav zhao_home_nav" aria-label="主站导航">${zhaoNavHtml}</nav>` : ''}
        <form class="zhao_header_search" id="zhao_header_search" action="search.html" method="get">${zhaoSearchHtml}</form>
        ${zhaoPromoHtml}
      </div>
      ${zhaoNavbarHtml}
    </div>`}`;

  const zhaoSearchForm = document.getElementById('zhao_header_search');
  if (zhaoSearchForm) {
    zhaoSearchForm.addEventListener('submit', (zhaoEvent) => {
      zhaoEvent.preventDefault();
      const zhaoKeyword = (zhaoSearchForm.querySelector('input[name="kw"]') || {}).value;
      if (!zhaoKeyword || !zhaoKeyword.trim()) {
        zhaoToast('请输入搜索关键词', 'error');
        return;
      }
      const zhaoSearchType = zhaoIsBookPage ? '&type=book' : '';
      if (zhaoIsMusicPage) {
        window.location.href = `music.html?kw=${encodeURIComponent(zhaoKeyword.trim())}#zhao_music_albums`;
        return;
      }
      if (zhaoIsPodcastPage) {
        window.location.href = `podcast.html?kw=${encodeURIComponent(zhaoKeyword.trim())}#zhao_podcast_recommend`;
        return;
      }
      if (zhaoIsGamePage) {
        window.location.href = `game.html?kw=${encodeURIComponent(zhaoKeyword.trim())}#zhao_game_hot`;
        return;
      }
      if (zhaoIsCityPage) {
        window.location.href = `city.html?kw=${encodeURIComponent(zhaoKeyword.trim())}#zhao_city_results`;
        return;
      }
      if (zhaoIsGroupPage) {
        const zhaoGroupView = new URLSearchParams(window.location.search).get('view') === 'explore' ? 'view=explore&' : '';
        window.location.href = `group.html?${zhaoGroupView}kw=${encodeURIComponent(zhaoKeyword.trim())}`;
        return;
      }
      window.location.href = `search.html?kw=${encodeURIComponent(zhaoKeyword.trim())}${zhaoSearchType}`;
    });
  }

  const zhaoLogoutBtn = document.getElementById('zhao_logout_btn');
  if (zhaoLogoutBtn) {
    zhaoLogoutBtn.addEventListener('click', zhaoLogout);
  }
}

/** 渲染页脚 */
function zhaoRenderFooter() {
  const zhaoHost = document.getElementById('zhao_footer');
  if (!zhaoHost) {
    return;
  }
  zhaoHost.innerHTML = `
    <footer class="zhao_footer">
      <div class="zhao_container">
        <div class="zhao_footer_top">
          <div>
            <div class="zhao_footer_brand"><span class="zhao_logo_mark">豆</span>豆瓣 · 课程项目</div>
            <p class="zhao_footer_desc">本项目为《高级网页设计I》三级项目作品，以豆瓣 PC 端为参照，使用原生 HTML / CSS / JavaScript 与 Express + SQLite 实现，仅供教学演示使用。</p>
          </div>
          <div class="zhao_footer_col">
            <h4>浏览</h4>
            <ul>
              <li><a href="index.html">首页推荐</a></li>
              <li><a href="movie.html">电影榜单</a></li>
              <li><a href="book.html">图书榜单</a></li>
              <li><a href="music.html">影视原声</a></li>
              <li><a href="city.html">同城活动</a></li>
              <li><a href="group.html">讨论小组</a></li>
              <li><a href="ai.html">AI 助手</a></li>
              <li><a href="search.html">搜索发现</a></li>
            </ul>
          </div>
          <div class="zhao_footer_col">
            <h4>我的豆瓣</h4>
            <ul>
              <li><a href="profile.html">个人中心</a></li>
              <li><a href="profile.html#favorite">我的收藏</a></li>
              <li><a href="login.html">登录</a></li>
              <li><a href="register.html">注册</a></li>
            </ul>
          </div>
          <div class="zhao_footer_col">
            <h4>关于</h4>
            <ul>
              <li><a href="about.html">项目说明</a></li>
              <li><a href="about.html#tech">技术栈</a></li>
              <li><a href="24002120201-赵国庆-interface.md">接口文档</a></li>
              <li><a href="24002120201-赵国庆-database.md">数据库文档</a></li>
            </ul>
          </div>
        </div>
        <div class="zhao_footer_bottom">
          <span>© 2026 豆瓣模仿 · 赵国庆 24002120201 · 计算机24001</span>
          <span>《高级网页设计I》三级项目 · 课程号 52001CC0DM · 仅供学习交流</span>
        </div>
      </div>
    </footer>`;
}

/* ============================================================
   八、返回顶部 / 滚动入场动画
   ============================================================ */
function zhaoInitBackTop() {
  if (document.getElementById('zhao_backtop')) {
    return;
  }
  const zhaoBtn = document.createElement('button');
  zhaoBtn.id = 'zhao_backtop';
  zhaoBtn.className = 'zhao_backtop';
  zhaoBtn.type = 'button';
  zhaoBtn.setAttribute('aria-label', '返回顶部');
  zhaoBtn.innerHTML = zhaoIcon('arrow-up');
  document.body.appendChild(zhaoBtn);

  const zhaoOnScroll = () => {
    zhaoBtn.classList.toggle('is_show', window.scrollY > 320);
  };
  window.addEventListener('scroll', zhaoOnScroll, { passive: true });
  zhaoOnScroll();

  zhaoBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

let zhaoRevealObserver = null;

/** 初始化滚动入场动画（动态插入的内容可再次调用） */
function zhaoInitReveal(zhaoRoot = document) {
  const zhaoNodes = zhaoRoot.querySelectorAll('.zhao_reveal:not(.is_show)');
  if (!('IntersectionObserver' in window)) {
    zhaoNodes.forEach((zhaoNode) => zhaoNode.classList.add('is_show'));
    return;
  }
  if (!zhaoRevealObserver) {
    zhaoRevealObserver = new IntersectionObserver((zhaoEntries) => {
      zhaoEntries.forEach((zhaoEntry) => {
        if (zhaoEntry.isIntersecting) {
          zhaoEntry.target.classList.add('is_show');
          zhaoRevealObserver.unobserve(zhaoEntry.target);
        }
      });
    }, { threshold: 0.12 });
  }
  zhaoNodes.forEach((zhaoNode) => zhaoRevealObserver.observe(zhaoNode));
}

/* ============================================================
   九、AI 智能客服挂件（全站悬浮，后台页面不显示）
   ============================================================ */
const ZHAO_CHAT_QUICK = ['推荐几部高分电影', '有哪些高分图书', '怎么收藏条目', '后台管理在哪里'];

const zhaoChatState = { history: [], sending: false, inited: false };

/** 生成一条对话气泡 */
function zhaoChatBubble(zhaoRole, zhaoText, zhaoMeta = '') {
  const zhaoContent = zhaoEscape(zhaoText).replace(/\n/g, '<br>');
  return `<div class="zhao_chat_msg${zhaoRole === 'user' ? ' is_user' : ''}">
    <span class="zhao_chat_msg_avatar">${zhaoRole === 'user' ? '我' : 'AI'}</span>
    <div class="zhao_chat_msg_main">
      <div class="zhao_chat_bubble">${zhaoContent}</div>
      ${zhaoMeta ? `<div class="zhao_chat_meta">${zhaoEscape(zhaoMeta)}</div>` : ''}
    </div>
  </div>`;
}

/** 滚动到对话底部 */
function zhaoChatScroll() {
  const zhaoBody = document.getElementById('zhao_chat_body');
  if (zhaoBody) {
    zhaoBody.scrollTop = zhaoBody.scrollHeight;
  }
}

/** 展开 / 收起客服面板 */
function zhaoToggleChat(zhaoOpen) {
  const zhaoBox = document.getElementById('zhao_chat');
  const zhaoPanel = document.getElementById('zhao_chat_panel');
  if (!zhaoBox || !zhaoPanel) {
    return;
  }
  zhaoBox.classList.toggle('is_open', zhaoOpen);
  zhaoPanel.setAttribute('aria-hidden', zhaoOpen ? 'false' : 'true');
  if (zhaoOpen) {
    zhaoChatScroll();
    setTimeout(() => document.getElementById('zhao_chat_input').focus(), 260);
  }
}

/** 离线兜底回复：后端不可用（纯静态托管）时仍能演示客服问答 */
function zhaoChatOfflineReply(zhaoMessage) {
  const zhaoText = String(zhaoMessage || '');
  if (/收藏/.test(zhaoText)) {
    return '登录后在电影或图书详情页点击「收藏」按钮即可加入我的收藏，个人中心可统一查看。';
  }
  if (/登录|注册|账号/.test(zhaoText)) {
    return '点击右上角「登录 / 注册」进入账号页，登录需要输入 4 位图形验证码。';
  }
  if (/评分|短评|评论/.test(zhaoText)) {
    return '在详情页底部选择星级并填写不少于 5 个字的短评即可提交。';
  }
  if (/后台|管理/.test(zhaoText)) {
    return '管理员登录后可在右上角用户菜单进入后台，管理电影、图书、用户并查看统计图表。';
  }
  if (/图书|书/.test(zhaoText)) {
    return '图书页按评分与热度排序，详情页有内容简介与读者短评，可以先从《活着》《乡土中国》看起。';
  }
  return '当前为离线演示模式，可以先看看《肖申克的救赎》《我不是药神》等高口碑电影，启动后端服务后可获得大模型回答。';
}

/** 发送问题 */
async function zhaoChatSend(zhaoText) {
  const zhaoMessage = String(zhaoText || '').trim();
  if (!zhaoMessage || zhaoChatState.sending) {
    return;
  }
  zhaoChatState.sending = true;
  const zhaoBody = document.getElementById('zhao_chat_body');
  const zhaoInput = document.getElementById('zhao_chat_input');
  const zhaoSend = document.getElementById('zhao_chat_send');
  const zhaoQuick = document.getElementById('zhao_chat_quick');

  if (zhaoQuick) {
    zhaoQuick.remove();
  }
  zhaoInput.value = '';
  zhaoBody.insertAdjacentHTML('beforeend', zhaoChatBubble('user', zhaoMessage));
  zhaoBody.insertAdjacentHTML('beforeend', `
    <div class="zhao_chat_msg" id="zhao_chat_typing">
      <span class="zhao_chat_msg_avatar">AI</span>
      <div class="zhao_chat_msg_main"><div class="zhao_chat_bubble"><span class="zhao_chat_typing"><i></i><i></i><i></i></span></div></div>
    </div>`);
  zhaoChatScroll();
  zhaoSend.disabled = true;
  zhaoSend.textContent = '思考中';

  const zhaoRemoveTyping = () => {
    const zhaoTyping = document.getElementById('zhao_chat_typing');
    if (zhaoTyping) {
      zhaoTyping.remove();
    }
  };

  try {
    const zhaoData = await zhaoRequest('/api/chat/ai', {
      method: 'POST',
      timeout: 55000,
      body: { message: zhaoMessage, history: zhaoChatState.history.slice(-6) }
    });
    zhaoRemoveTyping();
    const zhaoMeta = zhaoData.source === 'llm' ? `${zhaoData.model} 生成` : '本地知识库回复';
    zhaoBody.insertAdjacentHTML('beforeend', zhaoChatBubble('assistant', zhaoData.reply, zhaoMeta));
    zhaoChatState.history.push({ role: 'user', content: zhaoMessage }, { role: 'assistant', content: zhaoData.reply });
  } catch (zhaoError) {
    zhaoRemoveTyping();
    const zhaoReply = zhaoChatOfflineReply(zhaoMessage);
    zhaoBody.insertAdjacentHTML('beforeend', zhaoChatBubble('assistant', zhaoReply, '离线演示回复'));
  } finally {
    zhaoChatState.sending = false;
    zhaoSend.disabled = false;
    zhaoSend.textContent = '发送';
    zhaoChatScroll();
    zhaoInput.focus();
  }
}

/** 初始化客服挂件 */
function zhaoInitChat() {
  if (zhaoChatState.inited || /\/admin\//.test(window.location.pathname)) {
    return;
  }
  zhaoChatState.inited = true;

  const zhaoBox = document.createElement('div');
  zhaoBox.className = 'zhao_chat';
  zhaoBox.id = 'zhao_chat';
  zhaoBox.innerHTML = `
    <button class="zhao_chat_trigger" type="button" id="zhao_chat_trigger" aria-label="打开 AI 智能客服">
      ${zhaoIcon('message')}<span class="zhao_chat_badge">AI</span>
    </button>
    <section class="zhao_chat_panel" id="zhao_chat_panel" aria-label="AI 智能客服" aria-hidden="true">
      <header class="zhao_chat_head">
        <div class="zhao_chat_head_main">
          <span class="zhao_chat_avatar">AI</span>
          <div>
            <b>豆瓣智能客服</b>
            <span>大模型驱动 · 可问电影 / 图书 / 使用问题</span>
          </div>
        </div>
        <button class="zhao_chat_close" type="button" id="zhao_chat_close" aria-label="收起客服">×</button>
      </header>
      <div class="zhao_chat_body" id="zhao_chat_body"></div>
      <form class="zhao_chat_form" id="zhao_chat_form">
        <input type="text" id="zhao_chat_input" placeholder="例如：推荐几部高分电影" maxlength="120" autocomplete="off">
        <button class="zhao_chat_send" type="submit" id="zhao_chat_send">发送</button>
      </form>
      <p class="zhao_chat_tip">回答由大模型生成，仅供参考 · <a href="ai.html">打开完整 AI 页面</a></p>
    </section>`;
  document.body.appendChild(zhaoBox);

  const zhaoBody = document.getElementById('zhao_chat_body');
  zhaoBody.innerHTML = zhaoChatBubble('assistant', '你好，我是站内 AI 智能客服。可以帮你找高分电影 / 图书，也能解答评分、收藏、登录等问题。')
    + `<div class="zhao_chat_quick" id="zhao_chat_quick">${ZHAO_CHAT_QUICK.map((zhaoQuestion) => `<button class="zhao_chat_chip" type="button" data-q="${zhaoEscape(zhaoQuestion)}">${zhaoEscape(zhaoQuestion)}</button>`).join('')}</div>`;

  document.getElementById('zhao_chat_trigger').addEventListener('click', () => zhaoToggleChat(true));
  document.getElementById('zhao_chat_close').addEventListener('click', () => zhaoToggleChat(false));
  document.getElementById('zhao_chat_form').addEventListener('submit', (zhaoEvent) => {
    zhaoEvent.preventDefault();
    zhaoChatSend(document.getElementById('zhao_chat_input').value);
  });
  zhaoBody.addEventListener('click', (zhaoEvent) => {
    const zhaoChip = zhaoEvent.target.closest('[data-q]');
    if (zhaoChip) {
      zhaoChatSend(zhaoChip.dataset.q);
    }
  });
  document.addEventListener('keydown', (zhaoEvent) => {
    if (zhaoEvent.key === 'Escape') {
      zhaoToggleChat(false);
    }
  });
}

/* ============================================================
   十、公共初始化（DOM 就绪后自动执行）
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  zhaoInjectSprite();
  zhaoRenderHeader();
  zhaoRenderFooter();
  zhaoInitBackTop();
  zhaoInitReveal();
  zhaoInitChat();
  /* 合作联系网址统一指向本服务器关于页，本地与线上部署自动适配 */
  document.querySelectorAll('.zhao_contact_url').forEach((zhaoLink) => {
    zhaoLink.href = 'about.html';
    zhaoLink.textContent = `${window.location.origin}/about.html`;
  });
});
