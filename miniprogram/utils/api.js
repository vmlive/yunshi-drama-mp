/**
 * 统一数据访问层
 * USE_MOCK=true  → 本地演示数据（无需 AppID / EnvId）
 * USE_MOCK=false → 调用云函数（服务端校验 openid 与数据归属）
 * 页面只依赖本模块，切换环境不改业务代码。
 */
const config = require('../config.js');
const mock = require('./mock-data.js');

function call(name, data) {
  if (config.USE_MOCK) {
    return Promise.resolve().then(() => {
      const fn = mock[name];
      if (typeof fn !== 'function') {
        throw new Error('[manju] mock 未实现方法: ' + name);
      }
      return fn(data || {});
    });
  }
  return wx.cloud.callFunction({ name, data: data || {} }).then(res => {
    const result = res && res.result;
    if (!result || result.ok === false) {
      throw new Error((result && result.message) || '云函数返回异常');
    }
    return result.data !== undefined ? result.data : result;
  });
}

module.exports = {
  // getDramaList 一次返回 { list, total, hasMore, categories }
  getDramas: params => call('getDramaList', params),
  getDramaDetail: params => call('getDramaDetail', params),
  updateProgress: params => call('updateProgress', params),
  toggleFavorite: params => call('toggleFavorite', params),
  toggleLike: params => call('toggleLike', params),
  getMyList: params => call('getMyList', params),
  getOpenid: params => call('login', params)
};
