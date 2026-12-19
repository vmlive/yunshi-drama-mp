const api = require('../../utils/api.js');

const PAGE_SIZE = 10;

Page({
  data: {
    categories: [],
    category: '全部',
    list: [],
    page: 1,
    hasMore: false,
    loading: false
  },

  onLoad() {
    this.load(true);
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  onPullDownRefresh() {
    this.load(true).then(() => wx.stopPullDownRefresh());
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.load(false);
    }
  },

  onCategory(e) {
    const cat = e.currentTarget.dataset.cat;
    if (cat === this.data.category) return;
    this.setData({ category: cat }, () => this.load(true));
  },

  load(reset) {
    const page = reset ? 1 : this.data.page + 1;
    this.setData({ loading: true });
    return api.getDramas({
      category: this.data.category,
      page,
      pageSize: PAGE_SIZE
    }).then(res => {
      this.setData({
        list: reset ? res.list : this.data.list.concat(res.list),
        categories: res.categories || this.data.categories,
        page,
        hasMore: !!res.hasMore,
        loading: false
      });
    }).catch(err => {
      console.error('[manju] 剧集列表加载失败', err);
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    });
  }
});
