const api = require('../../utils/api.js');
const app = getApp();

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return m + ':' + (ss < 10 ? '0' : '') + ss;
}

Page({
  data: {
    myList: [],
    favoriteCount: 0,
    likedCount: 0,
    isMock: app.globalData.isMock
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this.loadMyList();
  },

  loadMyList() {
    api.getMyList().then(res => {
      const list = (res && res.list) || [];
      const decorated = list.map(item => Object.assign({}, item, {
        progressText: fmtTime(item.progressSec)
      }));
      this.setData({
        myList: decorated,
        favoriteCount: decorated.filter(i => i.favorited).length,
        likedCount: decorated.filter(i => i.liked).length
      });
    }).catch(err => {
      console.error('[manju] 我的列表加载失败', err);
    });
  },

  onOpenDrama(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: '/pages/play/play?id=' + encodeURIComponent(id) });
  }
});
