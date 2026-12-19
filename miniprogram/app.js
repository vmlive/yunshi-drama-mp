const config = require('./config.js');

App({
  globalData: {
    // openid 由云函数返回，客户端不自行伪造
    openid: null,
    isMock: config.USE_MOCK
  },

  onLaunch() {
    if (!config.USE_MOCK) {
      if (!wx.cloud) {
        console.error('[manju] 当前基础库不支持云开发，请将调试基础库调至 2.2.3 以上');
        return;
      }
      wx.cloud.init({
        env: config.ENV_ID,
        traceUser: true
      });
    } else {
      console.info('[manju] 演示数据模式：未连接云环境，所有读写走本地 mock');
    }
  }
});
