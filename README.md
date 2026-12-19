# 叙辰漫剧小程序（受托开发交付版）

微信原生小程序 + 云开发（CloudBase）免运维方案。素材由委托方提供（自有版权），本仓库只含程序代码。

## 0. 协作边界（务必先读）

| 事项 | 责任方 | 说明 |
|---|---|---|
| 小程序注册、企业主体、认证 | 委托方 | 类目主体必须是委托方，不能用开发方身份 |
| 文娱-微短剧 类目申请 | 委托方 | 需《广播电视节目制作经营许可证》+ 审核员证等，约 20 工作日 |
| 广电备案 + 工信部备案 | 委托方 | 委托方持证，走平台统一上报通道 |
| 剧目提审、媒资管理 | 委托方 | 每部剧单独过审，审核通过后只能用官方播放器播过审链接 |
| 云开发环境开通与付费 | 委托方 | 环境归属委托方腾讯云账号 |
| 素材版权存证 | 委托方 | 保留 AI 生成提示词、授权合同、剧本溯源 |
| 程序开发、交付、部署支持 | 开发方 | 本仓库代码 + 本文档 |
| 代码提审、发布 | 委托方管理员操作，开发方协助 |

> 合规规则以微信开放平台与广电最新官方说明为准，本文档不保证当前开通资格。

## 1. 当前状态（可直接验证的部分）

- **无需 AppID / EnvId**：`miniprogram/config.js` 中 `USE_MOCK = true`，页面读取本地演示数据。
- 打开微信开发者工具 → 导入项目 → 选择本目录 → 可用「测试号」或占位 AppID 进入，验证首页/发现/我的/播放页 UI 与交互（选集、点赞、收藏、进度续播、搜索）。
- 演示模式下所有数据保存在本地内存，关闭小程序即重置，不写入任何云端。

## 2. 目录结构

```
miniprogram/                 小程序前端
  config.js                  ★ 占位符集中配置（ENV_ID / USE_MOCK）
  app.js / app.json / app.wxss
  utils/api.js               统一数据访问层（mock / 云函数双通道）
  utils/mock-data.js         本地演示数据
  components/drama-card/     剧集卡片公共组件
  custom-tab-bar/            文字 tabBar
  pages/index|play|search|mine/
cloudfunctions/              云函数（各含独立 package.json）
  login/ getDramaList/ getDramaDetail/ updateProgress/
  toggleFavorite/ toggleLike/ getMyList/
tools/
  transcode.sh               ts → mp4 转码脚本
  seed-dramas.json           剧集导入模板
  seed-episodes.json         分集导入模板
```

## 3. 接入委托方正式环境（按顺序）

1. **替换 AppID**：`project.config.json` 的 `appid` 改为委托方小程序 AppID。
2. **开通云开发**：委托方在开发者工具点「云开发」开通环境（腾讯云账号需实名），拿到 EnvId。
3. **替换 EnvId**：`miniprogram/config.js` 的 `ENV_ID` 填委托方 EnvId，`USE_MOCK` 改为 `false`。
4. **创建数据库集合**：云开发控制台 → 数据库，创建 4 个集合：
   - `dramas`、`episodes`、`users`、`records`
   - **权限建议**：`dramas`/`episodes` 设为「仅管理端可读写」（所有读写走云函数）；`users`/`records` 同样仅管理端可读写，避免客户端越权。
5. **导入示例数据**：把 `tools/seed-*.json` 中的 `PLACEHOLDER_*` 替换为真实云存储 fileID / 过审视频链接后，在对应集合导入。
6. **部署云函数**：开发者工具中右键每个云函数目录 → 上传并部署（云端安装依赖）。
7. **素材处理**：
   - ts 转 mp4：`bash tools/transcode.sh <源目录> <输出目录>`
   - 上传 mp4 与封面到云存储，建议目录：`dramas/{剧ID}/ep{N}.mp4`
   - 在 `episodes` 集合的 `videoUrl` 填入**微信官方短剧播放器插件的过审链接**（不是普通云存储直链）。
8. **接入官方播放器**：类目通过后，按微信官方短剧播放器插件文档，替换 `pages/play/play.wxml` 中的 `<video>` 组件。
9. **提审发布**：类目通过 → 剧目过审 → 代码提审 → 发布，由委托方管理员操作。

## 4. 服务端校验说明（安全要点）

- 所有云函数用 `cloud.getWXContext().OPENID` 取身份，**忽略前端传入的 openid**。
- `updateProgress` 校验 `episodeId` 必须属于对应 `dramaId`，防止伪造关联。
- `records` 的 `_openid` 由云函数 `add` 自动写入，**代码从不手写 `_openid`**。
- 云函数均返回 `{ ok, data | message }`，前端 `utils/api.js` 统一解析。
- 无付费功能，故不涉及虚拟支付；如后续加付费，须另行接入并遵守短剧行业规范（价格公示、消耗提示、人工客服等）。

## 5. 验收清单

- [ ] 演示模式下：首页分类切换、剧集列表、点击进入播放页正常
- [ ] 播放页：选集切换、点赞/收藏状态切换、进度上报不报错
- [ ] 发现页：关键词搜索、热门词点击、空结果提示
- [ ] 我的页：观看记录、收藏/点赞计数正确
- [ ] 切换 `USE_MOCK=false` 并接入环境后：云函数全部部署成功、调用无报错
- [ ] 所有 JSON 可解析、页面在 `app.json` 注册完整、组件引用路径存在
- [ ] 类目与剧目过审后：官方播放器可播过审链接

## 6. 已知待接入点

- 官方短剧播放器插件（需类目通过后由委托方提供）
- 订阅消息（更新提醒，第二阶段）
- 版权存证材料（委托方提供）
- 真实素材与剧目数据（委托方提供）

## 7. 开发流程与 Git 协作约定

### 仓库信息

- 远程仓库：`https://github.com/vmlive/yunshi-drama-mp`
- 主分支：`main`（已设置上游跟踪 `origin/main`）
- 协作者 clone 后即可用微信开发者工具导入根目录验证演示模式：

```bash
git clone https://github.com/vmlive/yunshi-drama-mp.git
```

### 自动提交约定（开发方必读）

- 工程目录已初始化 Git 仓库；每次会话结束前，若代码有改动，自动执行
  `git add` → `git commit` → `git push origin main`，commit message 按本次改动主题生成
  （Conventional Commits 风格，如 `feat: 新增播放页选集`）。
- 该约定记录在 `.workbuddy/memory/MEMORY.md`，由 WorkBuddy 会话自动遵守，无需手动敲命令。
- 换电脑或凭据过期时，推送会要求认证：用 **GitHub Personal Access Token** 替代密码，
  不要把 token 发给任何人或写进代码。

### 安全红线（务必遵守）

1. `miniprogram/config.js` 中的 `ENV_ID` / `USE_MOCK` 与 `project.config.json` 的 `appid`
   保持占位符；接入真实环境时用本地未跟踪文件或环境变量，**不要把真实值提交入库**。
2. **AppSecret、支付密钥、任何 token 绝不进仓库**——`.gitignore` 已挡住 `*.key` / `*.pem` / `.env` 等，
   但根本原则是不把它们写进代码或对话。
3. `.workbuddy/memory/*.md` 仅本地保留，不作为小程序源码推送。
4. 推送失败时保留本地 commit，先排查认证原因，不要跳过提交。
