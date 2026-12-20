/*
 * 姓名：赵国庆  学号：24002120201
 * 文件：zhao_fm.js
 * 创建时间：2026-12-18  最后修改：2026-12-18
 * 大模型：Kimi-K3.1-Pro
 * 说明：豆瓣FM页面脚本（兆赫切换、播放控制、歌单/专辑渲染、迷你播放器）
 */
(function () {
  'use strict';

  // ====== 常量 ======
  const ZHAO_FM_MHZ = [
    { key: 'private', label: '私人兆赫', tag: '#个性化', color: '#2CB67D' },
    { key: 'fashion', label: '都市风尚', tag: '#CityPop', color: '#FF6B9D' },
    { key: 'folk', label: '独立民谣', tag: '#Folk', color: '#8BC34A' },
    { key: 'electronic', label: '城市电子', tag: '#Electronic', color: '#7C4DFF' },
    { key: 'jazz', label: '深夜爵士', tag: '#Jazz', color: '#FF9800' },
    { key: 'ost', label: '影视原声', tag: '#OST', color: '#F44336' },
    { key: 'hiphop', label: '嘻哈说唱', tag: '#HipHop', color: '#607D8B' },
    { key: 'classical', label: '古典交响', tag: '#Classical', color: '#9C27B0' },
    { key: 'pop', label: '流行热歌', tag: '#Pop', color: '#03A9F4' },
    { key: 'rock', label: '摇滚金属', tag: '#Rock', color: '#E53935' },
    { key: 'rnb', label: 'R&B灵魂', tag: '#RnB', color: '#FF5722' },
    { key: 'world', label: '世界音乐', tag: '#World', color: '#00897B' }
  ];

  const ZHAO_FM_PLAYLISTS = [
    { title: '深夜独处时听的氛围电子', creator: '豆瓣FM精选', count: 32 },
    { title: '通勤路上的轻快民谣', creator: '小站编辑', count: 28 },
    { title: '夏日午后·City Pop精选', creator: '私人兆赫', count: 45 },
    { title: '专注工作时的Lo-Fi节拍', creator: '豆瓣FM精选', count: 60 },
    { title: '适合深夜发呆的爵士', creator: '深夜爵士兆赫', count: 24 },
    { title: '华语独立女声·温柔系', creator: '编辑推荐', count: 38 },
    { title: '日本City Pop黄金年代', creator: '都市风尚兆赫', count: 42 },
    { title: '摇滚现场·燃爆瞬间', creator: '摇滚金属兆赫', count: 35 },
    { title: '电影里那些戳心的OST', creator: '影视原声兆赫', count: 50 },
    { title: '下雨天·窗外雨声配轻音乐', creator: '私人兆赫', count: 30 }
  ];

  const ZHAO_FM_ALBUMS = [
    { title: 'Midnight Drive', artist: 'Various Artists', rating: 9.2 },
    { title: '海边的卡夫卡 OST', artist: '久石让', rating: 9.5 },
    { title: 'City Pop Vol.1', artist: '竹内まりや', rating: 9.0 },
    { title: '爵士深夜', artist: 'Ella Fitzgerald', rating: 9.3 },
    { title: '独立民谣精选', artist: 'Various', rating: 8.9 },
    { title: 'Electronic Dreams', artist: 'Bonobo', rating: 9.1 },
    { title: '华语金曲·二十年', artist: '周杰伦', rating: 9.4 },
    { title: '摇滚黄金时代', artist: 'Queen', rating: 9.6 },
    { title: 'R&B 灵魂精选', artist: 'Mary J. Blige', rating: 8.8 },
    { title: '古典入门·贝多芬', artist: 'Karajan', rating: 9.7 }
  ];

  const ZHAO_FM_SONGS = [
    { title: 'きみは New Age', artist: 'さらうんど', album: 'Midnight Drive', mhz: '都市风尚' },
    { title: '晚风心里吹', artist: '阿梨粤', album: '晚风心里吹', mhz: '私人兆赫' },
    { title: 'Lemon', artist: '米津玄师', album: 'STRAY SHEEP', mhz: '流行热歌' },
    { title: '夜空中最亮的星', artist: '逃跑计划', album: '世界', mhz: '独立民谣' },
    { title: 'Sunset Lover', artist: 'Petit Biscuit', album: 'Presence', mhz: '城市电子' },
    { title: 'Fly Me To The Moon', artist: 'Frank Sinatra', album: '爵士深夜', mhz: '深夜爵士' },
    { title: '一剪梅', artist: '费玉清', album: '一剪梅', mhz: '流行热歌' },
    { title: 'Bohemian Rhapsody', artist: 'Queen', album: 'A Night at the Opera', mhz: '摇滚金属' },
    { title: '海阔天空', artist: 'Beyond', album: '乐与怒', mhz: '摇滚金属' },
    { title: 'Imagine', artist: 'John Lennon', album: 'Imagine', mhz: '世界音乐' },
    { title: '告白气球', artist: '周杰伦', album: '周杰伦的床边故事', mhz: '流行热歌' },
    { title: 'Despacito', artist: 'Luis Fonsi', album: 'Vida', mhz: '嘻哈说唱' }
  ];

  // ====== 运行态 ======
  let zhaoCurrentMhz = ZHAO_FM_MHZ[0];
  let zhaoCurrentSong = ZHAO_FM_SONGS[0];
  let zhaoIsPlaying = false;
  let zhaoProgressTimer = null;
  let zhaoProgressSec = 0;
  let zhaoDurationSec = 245; // 4:05 示例

  // ====== 工具 ======
  const zhaoEl = (id) => document.getElementById(id);
  const zhaoPad = (n) => String(n).padStart(2, '0');
  const zhaoFmt = (sec) => `${zhaoPad(Math.floor(sec / 60))}:${zhaoPad(sec % 60)}`;

  // ====== 1. 渲染兆赫切换条 ======
  function zhaoRenderMhz() {
    const tabs = zhaoEl('zhao_fm_mhz_tabs');
    if (!tabs) return;
    tabs.innerHTML = ZHAO_FM_MHZ.map((m) => {
      const active = m.key === zhaoCurrentMhz.key ? ' is_active' : '';
      return `<button type="button" class="zhao_fm_mhz_tab${active}" data-mhz="${m.key}" role="tab">
        <span class="zhao_fm_mhz_dot" style="background:${m.color}"></span>
        <span class="zhao_fm_mhz_label">${m.label}</span>
        <span class="zhao_fm_mhz_tag">${m.tag}</span>
      </button>`;
    }).join('');

    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mhz]');
      if (!btn) return;
      const key = btn.dataset.mhz;
      const target = ZHAO_FM_MHZ.find((m) => m.key === key);
      if (target && target.key !== zhaoCurrentMhz.key) {
        zhaoCurrentMhz = target;
        zhaoRenderMhz();
        zhaoSwitchSongFromMhz();
      }
    });
  }

  function zhaoSwitchSongFromMhz() {
    // 模拟切歌：从猜你喜欢里随机挑一首当当前播放
    zhaoCurrentSong = ZHAO_FM_SONGS[Math.floor(Math.random() * ZHAO_FM_SONGS.length)];
    zhaoProgressSec = 0;
    zhaoRenderPlayer();
    zhaoMiniRefresh();
  }

  // ====== 2. 渲染核心播放器 ======
  function zhaoRenderPlayer() {
    const cover = zhaoEl('zhao_fm_cover');
    const title = zhaoEl('zhao_fm_song_title');
    const artist = zhaoEl('zhao_fm_song_artist');
    const album = zhaoEl('zhao_fm_song_album');
    const mhzLabel = zhaoEl('zhao_fm_current_mhz');
    const totalTime = zhaoEl('zhao_fm_time_total');

    if (cover) cover.src = `images/fm/cover-fm-${(ZHAO_FM_SONGS.indexOf(zhaoCurrentSong) % 6) + 1}.jpg`;
    if (title) title.textContent = zhaoCurrentSong.title;
    if (artist) artist.textContent = `${zhaoCurrentSong.artist}`;
    if (album) album.textContent = `专辑：${zhaoCurrentSong.album}`;
    if (mhzLabel) mhzLabel.textContent = zhaoCurrentMhz.label;
    if (totalTime) totalTime.textContent = zhaoFmt(zhaoDurationSec);
    zhaoUpdateProgressUI();
  }

  function zhaoUpdateProgressUI() {
    const cur = zhaoEl('zhao_fm_time_cur');
    const fill = zhaoEl('zhao_fm_progress_fill');
    const miniFill = zhaoEl('zhao_fm_mini_fill');
    if (cur) cur.textContent = zhaoFmt(zhaoProgressSec);
    const pct = Math.min(100, (zhaoProgressSec / zhaoDurationSec) * 100);
    if (fill) fill.style.width = `${pct}%`;
    if (miniFill) miniFill.style.width = `${pct}%`;
  }

  function zhaoStartProgress() {
    if (zhaoProgressTimer) return;
    zhaoProgressTimer = setInterval(() => {
      zhaoProgressSec += 1;
      if (zhaoProgressSec >= zhaoDurationSec) {
        zhaoProgressSec = 0;
        zhaoCurrentSong = ZHAO_FM_SONGS[Math.floor(Math.random() * ZHAO_FM_SONGS.length)];
        zhaoRenderPlayer();
        zhaoMiniRefresh();
      }
      zhaoUpdateProgressUI();
    }, 1000);
  }

  function zhaoStopProgress() {
    if (zhaoProgressTimer) {
      clearInterval(zhaoProgressTimer);
      zhaoProgressTimer = null;
    }
  }

  function zhaoTogglePlay() {
    zhaoIsPlaying = !zhaoIsPlaying;
    const play = document.querySelectorAll('.zhao_fm_icon_play');
    const pause = document.querySelectorAll('.zhao_fm_icon_pause');
    const mask = zhaoEl('zhao_fm_cover_mask');
    const cover = zhaoEl('zhao_fm_cover');

    play.forEach((p) => { p.style.display = zhaoIsPlaying ? 'none' : ''; });
    pause.forEach((p) => { p.style.display = zhaoIsPlaying ? '' : 'none'; });

    if (cover) cover.classList.toggle('is_spin', zhaoIsPlaying);
    if (mask) {
      if (zhaoIsPlaying) {
        mask.hidden = true;
      } else {
        mask.hidden = false;
      }
    }

    if (zhaoIsPlaying) zhaoStartProgress();
    else zhaoStopProgress();
  }

  // ====== 3. 渲染推荐歌单 ======
  function zhaoRenderPlaylists() {
    const grid = zhaoEl('zhao_fm_playlist_grid');
    if (!grid) return;
    grid.innerHTML = ZHAO_FM_PLAYLISTS.map((p, i) => {
      const hue = (i * 47 + 160) % 360;
      return `<a class="zhao_fm_playlist_card" href="music.html" data-playlist="${i}">
        <div class="zhao_fm_playlist_cover" style="background:linear-gradient(135deg, hsl(${hue},60%,55%), hsl(${(hue + 60) % 360},70%,45%));">
          <span class="zhao_fm_playlist_playing">▶</span>
          <span class="zhao_fm_playlist_count">${p.count} 首</span>
        </div>
        <h4 class="zhao_fm_playlist_title">${p.title}</h4>
        <span class="zhao_fm_playlist_creator">${p.creator}</span>
      </a>`;
    }).join('');
  }

  // ====== 4. 渲染热门专辑 ======
  function zhaoRenderAlbums() {
    const track = zhaoEl('zhao_fm_album_track');
    if (!track) return;
    track.innerHTML = ZHAO_FM_ALBUMS.map((a, i) => `
      <div class="zhao_fm_album_card" data-album="${i}">
        <div class="zhao_fm_album_cover" style="background:linear-gradient(${45 + i * 15}deg, #2CB67D, #4A8F6F);">
          <span class="zhao_fm_album_play">▶</span>
        </div>
        <h4 class="zhao_fm_album_title">${a.title}</h4>
        <span class="zhao_fm_album_artist">${a.artist}</span>
        <span class="zhao_fm_album_rating">★ ${a.rating}</span>
      </div>`).join('');
  }

  // ====== 5. 渲染猜你喜欢歌曲 ======
  function zhaoRenderSongs() {
    const list = zhaoEl('zhao_fm_song_list');
    if (!list) return;
    list.innerHTML = ZHAO_FM_SONGS.map((s, i) => `
      <li class="zhao_fm_song_item" data-song="${i}">
        <span class="zhao_fm_song_no">${zhaoPad(i + 1)}</span>
        <div class="zhao_fm_song_main">
          <span class="zhao_fm_song_title">${s.title}</span>
          <span class="zhao_fm_song_artist">${s.artist}</span>
        </div>
        <span class="zhao_fm_song_album">${s.album}</span>
        <span class="zhao_fm_song_mhz">${s.mhz}</span>
        <span class="zhao_fm_song_ops">
          <button type="button" class="zhao_fm_song_play_btn" aria-label="播放">▶</button>
          <button type="button" class="zhao_fm_song_like_btn" aria-label="喜欢">♥</button>
        </span>
      </li>`).join('');
  }

  // ====== 6. 迷你播放器同步 ======
  function zhaoMiniRefresh() {
    const cover = zhaoEl('zhao_fm_mini_cover');
    const title = zhaoEl('zhao_fm_mini_title');
    const artist = zhaoEl('zhao_fm_mini_artist');
    if (cover) cover.src = `images/fm/cover-fm-${(ZHAO_FM_SONGS.indexOf(zhaoCurrentSong) % 6) + 1}.jpg`;
    if (title) title.textContent = zhaoCurrentSong.title;
    if (artist) artist.textContent = zhaoCurrentSong.artist;
    zhaoUpdateProgressUI();
  }

  // ====== 7. 事件绑定 ======
  function zhaoBindEvents() {
    const playBtn = zhaoEl('zhao_fm_play');
    const miniPlay = document.querySelector('.zhao_fm_mini_ctrl .zhao_fm_play');
    if (playBtn) playBtn.addEventListener('click', zhaoTogglePlay);
    if (miniPlay) miniPlay.addEventListener('click', zhaoTogglePlay);

    const nextBtn = zhaoEl('zhao_fm_next');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      zhaoCurrentSong = ZHAO_FM_SONGS[(ZHAO_FM_SONGS.indexOf(zhaoCurrentSong) + 1) % ZHAO_FM_SONGS.length];
      zhaoProgressSec = 0;
      zhaoRenderPlayer();
      zhaoMiniRefresh();
    });

    const likeBtn = zhaoEl('zhao_fm_like');
    if (likeBtn) likeBtn.addEventListener('click', () => {
      likeBtn.classList.toggle('is_liked');
    });

    const refreshBtn = zhaoEl('zhao_fm_refresh');
    if (refreshBtn) refreshBtn.addEventListener('click', () => {
      // 随机重排猜你喜欢
      ZHAO_FM_SONGS.sort(() => Math.random() - 0.5);
      zhaoRenderSongs();
    });

    // 歌曲列表点击播放
    const songList = zhaoEl('zhao_fm_song_list');
    if (songList) {
      songList.addEventListener('click', (e) => {
        const btn = e.target.closest('.zhao_fm_song_play_btn');
        const item = e.target.closest('.zhao_fm_song_item');
        if (btn && item) {
          const idx = Number(item.dataset.song);
          zhaoCurrentSong = ZHAO_FM_SONGS[idx];
          zhaoProgressSec = 0;
          zhaoIsPlaying = true;
          zhaoRenderPlayer();
          zhaoMiniRefresh();
          const playIcons = document.querySelectorAll('.zhao_fm_icon_play');
          const pauseIcons = document.querySelectorAll('.zhao_fm_icon_pause');
          playIcons.forEach((p) => { p.style.display = 'none'; });
          pauseIcons.forEach((p) => { p.style.display = ''; });
          zhaoStartProgress();
        }
      });
    }

    // 封面点击切换播放
    const cover = zhaoEl('zhao_fm_cover');
    if (cover) cover.addEventListener('click', zhaoTogglePlay);

    // 迷你播放器隐藏/显示
    const miniBar = zhaoEl('zhao_fm_mini_bar');
    if (miniBar) {
      miniBar.addEventListener('click', (e) => {
        const rect = miniBar.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        zhaoProgressSec = Math.floor(ratio * zhaoDurationSec);
        zhaoUpdateProgressUI();
      });
    }

    // 搜索
    const searchBtn = zhaoEl('zhao_fm_search_btn');
    const searchInput = zhaoEl('zhao_fm_search_input');
    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => {
        const kw = searchInput.value.trim();
        if (kw) window.location.href = `search.html?kw=${encodeURIComponent(kw)}&type=music`;
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const kw = searchInput.value.trim();
          if (kw) window.location.href = `search.html?kw=${encodeURIComponent(kw)}&type=music`;
        }
      });
    }
  }

  // ====== 8. 初始化 ======
  function zhaoInitFm() {
    if (typeof ZHAO_PAGE !== 'undefined') {
      // header/footer 由 common.js 渲染，此处只负责频道内容
    }
    zhaoRenderMhz();
    zhaoRenderPlaylists();
    zhaoRenderAlbums();
    zhaoRenderSongs();
    zhaoRenderPlayer();
    zhaoMiniRefresh();
    zhaoBindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zhaoInitFm);
  } else {
    zhaoInitFm();
  }
})();
