const api = require('../../utils/api.js');

const PAGE_SIZE = 10;
const HOT_WORDS = ['重生', '玄幻', '穿越', '末世', '都市'];

Page({
  data: {
    keyword: '',
    hotWords: HOT_WORDS,
    list: [],
    total: 0,
    page: 1,
    hasMore: false,
    searched: false,
    loading: false
  },

  onLoad() {
    // 发现页默认展示全部剧集
    this.doSearch(true);
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.doSearch(false);
    }
  },

  onInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  onClear() {
    this.setData({ keyword: '' }, () => this.doSearch(true));
  },

  onHotWord(e) {
    this.setData({ keyword: e.currentTarget.dataset.kw }, () => this.doSearch(true));
  },

  onSearch() {
    this.doSearch(true);
  },

  doSearch(reset) {
    const page = reset ? 1 : this.data.page + 1;
    this.setData({ loading: true, searched: true });
    return api.getDramas({
      keyword: this.data.keyword.trim(),
      page,
      pageSize: PAGE_SIZE
    }).then(res => {
      this.setData({
        list: reset ? res.list : this.data.list.concat(res.list),
        total: res.total || 0,
        page,
        hasMore: !!res.hasMore,
        loading: false
      });
    }).catch(err => {
      console.error('[manju] 搜索失败', err);
      this.setData({ loading: false });
      wx.showToast({ title: '搜索失败', icon: 'none' });
    });
  }
});
