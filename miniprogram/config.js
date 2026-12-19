/**
 * 全局配置（受托开发交付版）
 * ------------------------------------------------------------------
 * 所有需要委托方提供的标识集中在此，不散落在业务代码中。
 * 未接入云环境时，USE_MOCK = true，页面读取本地演示数据，
 * 可在微信开发者工具「无 AppID / 测试号」模式下直接验证 UI 与交互。
 *
 * 接入委托方正式环境时，只需：
 *   1. 将 project.config.json 的 appid 替换为委托方小程序 AppID
 *   2. 将下方 ENV_ID 替换为委托方云开发环境 ID
 *   3. 将 USE_MOCK 改为 false
 *   4. 在云开发控制台创建集合并导入数据（见 README.md）
 */
module.exports = {
  // 委托方云开发环境 ID。占位符，接入前不要改动其他业务代码。
  ENV_ID: 'PLACEHOLDER_ENV_ID_REPLACE_ME',

  // true = 本地演示数据模式（无需云环境即可验证）
  // false = 调用真实云函数（需要 AppID + EnvId + 已部署云函数）
  USE_MOCK: true,

  // 演示数据所在模块（仅 USE_MOCK=true 时生效）
  MOCK_MODULE: 'utils/mock-data.js',

  // 集合名（与云函数、数据库导入脚本保持一致）
  COLLECTIONS: {
    DRAMAS: 'dramas',
    EPISODES: 'episodes',
    USERS: 'users',
    RECORDS: 'records'
  },

  // 短剧播放器提示。类目通过后由委托方接入「微信官方短剧播放器」插件，
  // 替换 pages/play 中的 <video> 组件。此处仅作说明，不含任何插件 ID。
  PLAYER_NOTE: '本地演示使用原生 video 组件；正式环境须使用微信官方短剧播放器插件播放过审链接。'
};
