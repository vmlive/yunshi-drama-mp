const api = require('../../utils/api.js');
const app = getApp();

Page({
  data: {
    dramaId: '',
    drama: null,
    episodes: [],
    currentEpisodeId: '',
    currentEpisode: null,
    record: { episodeId: '', progressSec: 0, liked: false, favorited: false },
    loading: true,
    isMock: app.globalData.isMock,
    videoContext: null
  },

  onLoad(options) {
    const id = options && options.id ? decodeURIComponent(options.id) : '';
    if (!id) {
      this.setData({ loading: false });
      return;
    }
    this.setData({ dramaId: id });
    this.loadDetail();
  },

  onUnload() {
    this.flushProgress();
  },

  onHide() {
    this.flushProgress();
  },

  loadDetail() {
    api.getDramaDetail({ dramaId: this.data.dramaId }).then(res => {
      if (!res || !res.drama) {
        this.setData({ loading: false });
        return;
      }
      const episodes = res.episodes || [];
      const record = res.record || {};
      // 续播：优先用记录里的剧集，否则第一集
      let currentEpisodeId = record.episodeId;
      if (!episodes.some(e => e._id === currentEpisodeId)) {
        currentEpisodeId = episodes.length ? episodes[0]._id : '';
      }
      const currentEpisode = episodes.find(e => e._id === currentEpisodeId) || null;
      this.setData({
        drama: res.drama,
        episodes,
        currentEpisodeId,
        currentEpisode,
        record: record,
        loading: false
      }, () => {
        this.data.videoContext = wx.createVideoContext('player', this);
        // 续播跳转：视频元数据加载后定位到上次进度
        const sec = Number(record.progressSec) || 0;
        if (sec > 0 && this.data.videoContext) {
          try {
            this.data.videoContext.seek(sec);
          } catch (e) {
            // 演示模式无真实播放器时忽略
          }
        }
      });
    }).catch(err => {
      console.error('[manju] 剧集详情加载失败', err);
      this.setData({ loading: false });
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    });
  },

  onSelectEpisode(e) {
    const id = e.currentTarget.dataset.id;
    if (!id || id === this.data.currentEpisodeId) return;
    // 切换剧集前先落库上一集进度
    this.flushProgress();
    const ep = this.data.episodes.find(item => item._id === id);
    if (!ep) return;
    this.setData({
      currentEpisodeId: id,
      currentEpisode: ep,
      record: Object.assign({}, this.data.record, { episodeId: id, progressSec: 0 })
    });
  },

  onTimeUpdate(e) {
    const current = Math.floor(e.detail.currentTime || 0);
    // 每 5 秒记录一次到内存，避免频繁写库
    if (!this._lastReported || current - this._lastReported >= 5) {
      this._lastReported = current;
      this._pendingSec = current;
    }
  },

  onEnded() {
    this.flushProgress();
    const idx = this.data.episodes.findIndex(e => e._id === this.data.currentEpisodeId);
    if (idx >= 0 && idx < this.data.episodes.length - 1) {
      const next = this.data.episodes[idx + 1];
      this.setData({
        currentEpisodeId: next._id,
        currentEpisode: next,
        record: Object.assign({}, this.data.record, { episodeId: next._id, progressSec: 0 })
      });
      wx.showToast({ title: '即将播放下一集', icon: 'none' });
    }
  },

  onVideoError() {
    wx.showToast({ title: '视频加载失败，请检查素材地址', icon: 'none' });
  },

  // 将待写入的进度落库（服务端按 openid 归属，忽略前端传入的 openid）
  flushProgress() {
    if (this._pendingSec === undefined || !this.data.dramaId || !this.data.currentEpisodeId) return;
    const sec = this._pendingSec;
    this._pendingSec = undefined;
    api.updateProgress({
      dramaId: this.data.dramaId,
      episodeId: this.data.currentEpisodeId,
      progressSec: sec
    }).catch(err => console.error('[manju] 进度上报失败', err));
  },

  onLike() {
    const next = !this.data.record.liked;
    api.toggleLike({ dramaId: this.data.dramaId, liked: next }).then(() => {
      this.setData({ record: Object.assign({}, this.data.record, { liked: next }) });
    }).catch(err => {
      console.error('[manju] 点赞失败', err);
      wx.showToast({ title: '操作失败', icon: 'none' });
    });
  },

  onFavorite() {
    const next = !this.data.record.favorited;
    api.toggleFavorite({ dramaId: this.data.dramaId, favorited: next }).then(() => {
      this.setData({ record: Object.assign({}, this.data.record, { favorited: next }) });
    }).catch(err => {
      console.error('[manju] 收藏失败', err);
      wx.showToast({ title: '操作失败', icon: 'none' });
    });
  }
});
