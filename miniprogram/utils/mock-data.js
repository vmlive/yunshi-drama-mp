/**
 * 本地演示数据（USE_MOCK=true 时生效）
 * 仅用于验证 UI 与交互，不含任何真实剧集或真实素材 URL。
 * 封面使用纯色占位（data URI SVG），不依赖外部图片资源。
 */

function cover(text, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="${color}"/><text x="150" y="205" font-size="34" fill="#ffffff" text-anchor="middle" font-family="sans-serif">${text}</text></svg>`;
  return 'data:image/svg+xml;base64,' + base64(svg);
}

function base64(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let out = '';
  let i = 0;
  while (i < str.length) {
    const a = str.charCodeAt(i++);
    const b = str.charCodeAt(i++);
    const c = str.charCodeAt(i++);
    const enc = ((a & 0xfc) >> 2);
    const enc2 = (((a & 0x03) << 4) | ((b & 0xf0) >> 4));
    const enc3 = isNaN(b) ? 64 : (((b & 0x0f) << 2) | ((c & 0xc0) >> 6));
    const enc4 = isNaN(c) ? 64 : (c & 0x3f);
    out += chars.charAt(enc) + chars.charAt(enc2) + chars.charAt(enc3) + chars.charAt(enc4);
  }
  return out;
}

const dramas = [
  {
    _id: 'd001',
    title: '重生之都市觉醒',
    description: '普通青年意外觉醒异能，从底层逆袭守护所爱之人。',
    categories: ['都市', '异能'],
    cover: cover('都市觉醒', '#4a6fa5'),
    episodeCount: 3,
    status: '完结',
    hot: 98200,
    updateTime: 1734400000000
  },
  {
    _id: 'd002',
    title: '剑逆苍穹',
    description: '少年持一柄残剑，踏碎诸天，问鼎武道之巅。',
    categories: ['玄幻', '热血'],
    cover: cover('剑逆苍穹', '#7a4a9d'),
    episodeCount: 3,
    status: '连载',
    hot: 87600,
    updateTime: 1734400000000
  },
  {
    _id: 'd003',
    title: '穿越千年遇君归',
    description: '一场意外穿越千年，与命中注定之人再续前缘。',
    categories: ['古风', '穿越'],
    cover: cover('千年相遇', '#b56576'),
    episodeCount: 2,
    status: '完结',
    hot: 76500,
    updateTime: 1734400000000
  },
  {
    _id: 'd004',
    title: '末世生存法则',
    description: '末日降临，唯有进化者才能存活，人性考验才刚刚开始。',
    categories: ['末世', '求生'],
    cover: cover('末世求生', '#5c7a5c'),
    episodeCount: 2,
    status: '连载',
    hot: 65400,
    updateTime: 1734400000000
  }
];

const episodes = [
  { _id: 'e001', dramaId: 'd001', index: 1, title: '第1集 觉醒之夜', duration: 95, cover: cover('第1集', '#4a6fa5') },
  { _id: 'e002', dramaId: 'd001', index: 2, title: '第2集 初次交锋', duration: 92, cover: cover('第2集', '#4a6fa5') },
  { _id: 'e003', dramaId: 'd001', index: 3, title: '第3集 反转', duration: 100, cover: cover('第3集', '#4a6fa5') },
  { _id: 'e004', dramaId: 'd002', index: 1, title: '第1集 残剑', duration: 88, cover: cover('第1集', '#7a4a9d') },
  { _id: 'e005', dramaId: 'd002', index: 2, title: '第2集 试炼', duration: 90, cover: cover('第2集', '#7a4a9d') },
  { _id: 'e006', dramaId: 'd002', index: 3, title: '第3集 破境', duration: 93, cover: cover('第3集', '#7a4a9d') },
  { _id: 'e007', dramaId: 'd003', index: 1, title: '第1集 穿越', duration: 86, cover: cover('第1集', '#b56576') },
  { _id: 'e008', dramaId: 'd003', index: 2, title: '第2集 重逢', duration: 89, cover: cover('第2集', '#b56576') },
  { _id: 'e009', dramaId: 'd004', index: 1, title: '第1集 降临', duration: 91, cover: cover('第1集', '#5c7a5c') },
  { _id: 'e010', dramaId: 'd004', index: 2, title: '第2集 进化', duration: 94, cover: cover('第2集', '#5c7a5c') }
];

const categories = ['全部', '都市', '玄幻', '古风', '穿越', '末世', '热血', '异能', '求生'];

// 演示模式下的本地记录：key = dramaId，value = { progressSec, episodeId, liked, favorited }
const records = {};

const mock = {
  getDramas({ category, keyword, page, pageSize }) {
    let list = dramas.slice();
    if (category && category !== '全部') {
      list = list.filter(d => d.categories.indexOf(category) !== -1);
    }
    if (keyword) {
      const k = keyword.toLowerCase();
      list = list.filter(d =>
        d.title.toLowerCase().indexOf(k) !== -1 ||
        d.description.toLowerCase().indexOf(k) !== -1 ||
        d.categories.some(c => c.toLowerCase().indexOf(k) !== -1)
      );
    }
    list.sort((a, b) => b.hot - a.hot);
    const start = (page - 1) * pageSize;
    return {
      list: list.slice(start, start + pageSize),
      total: list.length,
      hasMore: start + pageSize < list.length,
      categories: categories.slice()
    };
  },

  getCategories() {
    return categories.slice();
  },

  getDramaDetail({ dramaId }) {
    const drama = dramas.find(d => d._id === dramaId);
    if (!drama) return null;
    const eps = episodes
      .filter(e => e.dramaId === dramaId)
      .sort((a, b) => a.index - b.index);
    const rec = records[dramaId] || null;
    return {
      drama,
      episodes: eps,
      record: rec
        ? { episodeId: rec.episodeId, progressSec: rec.progressSec, liked: rec.liked, favorited: rec.favorited }
        : { episodeId: eps.length ? eps[0]._id : '', progressSec: 0, liked: false, favorited: false }
    };
  },

  updateProgress({ dramaId, episodeId, progressSec }) {
    const prev = records[dramaId] || { liked: false, favorited: false };
    records[dramaId] = {
      episodeId,
      progressSec: progressSec || 0,
      liked: !!prev.liked,
      favorited: !!prev.favorited
    };
    return { ok: true };
  },

  toggleFavorite({ dramaId, favorited }) {
    const prev = records[dramaId] || { episodeId: '', progressSec: 0, liked: false };
    records[dramaId] = Object.assign({}, prev, { favorited: !!favorited });
    return { ok: true, favorited: !!favorited };
  },

  toggleLike({ dramaId, liked }) {
    const prev = records[dramaId] || { episodeId: '', progressSec: 0, favorited: false };
    records[dramaId] = Object.assign({}, prev, { liked: !!liked });
    return { ok: true, liked: !!liked };
  },

  getMyList() {
    return Object.keys(records).map(dramaId => {
      const drama = dramas.find(d => d._id === dramaId);
      if (!drama) return null;
      return {
        dramaId,
        title: drama.title,
        cover: drama.cover,
        progressSec: records[dramaId].progressSec,
        favorited: !!records[dramaId].favorited,
        liked: !!records[dramaId].liked
      };
    }).filter(Boolean);
  },

  getOpenid() {
    return 'mock-openid-for-local-preview';
  }
};

module.exports = mock;
