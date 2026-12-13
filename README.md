# dsh-glm-plugin · GLM 额度

**简体中文** | [English](README.en.md)

DeepSeek Harness（DSH）插件：在右侧栏查看**智谱 GLM Coding Plan 国内站（bigmodel.cn）**的套餐额度与用量趋势。

> 仅支持国内站 `zai-coding-cn`（`open.bigmodel.cn`）。Key 直接复用「设置 → 模型」中该提供商已配置的 Key，**无需二次填写**。

> **从 DSH 0.2.x 升级到 0.3.0 的用户**：请更新插件到 `1.1.0`（或更新）。旧版 `1.0.0` 的 `engines.dsh` 为 `^0.2.3-alpha.2`，按 SemVer 不含 `0.3.0`，会被 DSH 判为版本不兼容而拒绝加载。详细步骤见 [升级指南](docs/UPGRADE-1.1.0.md)。

![GLM 额度面板：总览 / 个人套餐 / 团队套餐](assets/panel.zh.png)

## 功能

- **右侧栏「GLM 额度」页签**：`总览 / 个人套餐 / 团队套餐` 分页。
  - 总览：每个套餐的额度环形图 + 账号总用量的今天 / 最近 7 天趋势。
  - 套餐页：每个窗口（5 小时积分、每周积分等）的进度条、已用/总额、重置倒计时；今天 / 7 天 / 30 天的 Token 用量、缓存命中率、趋势折线图（按小时 / 按天）与按模型分解。
- **会话头用量徽标**：显示 `GLM 10% / 8%`，点击打开额度面板。
- **设置页「GLM 额度」**：说明适用范围与依赖、实时检测 Key 状态；团队套餐的 `organization` / `project`（默认展开）。
- 主题跟随 DSH 明暗色（使用 `--dsw-alias-*` token）。

![设置 · GLM 额度](assets/settings.zh.png)

## 适用范围与依赖（重要）

- 仅支持**智谱 GLM Coding Plan 国内站**（`bigmodel.cn`）；国际站 `z.ai` 及其它提供商暂不支持。
- 本插件**不保存 Key**，而是复用「设置 → 模型」里 **`zai-coding-cn`** 提供商已配置的凭据（默认引用名 `ZAI_CODING_CN_API_KEY`）。请先在那里添加并填好该提供商。

## 安装

要求：DeepSeek Harness `^0.3.0-rc.1`（桌面端或 Web 端）。

- **从 npm 安装（推荐）**：打开 Plugins 页面「添加插件」，输入 `dsh-glm-plugin`（或 `dsh-glm-plugin@latest`）；等价于 `plugin_manager install_bundle`。
- **本地目录安装（开发）**：在 Plugins 页面「添加插件」选择本仓库目录，或让 Agent 用 `plugin_manager install_bundle` 指向该目录。

安装后：右栏「+」→「GLM 额度」，或点会话头 `GLM xx%` 徽标；设置 → GLM 额度 查看状态与团队参数。

## 使用前：配好模型提供商

在 **设置 → 模型** 中配置 `zai-coding-cn`（智谱国内 Coding Plan）并填入 API Key。插件会自动复用它查询额度。

- 若未配置 Key：面板会提示「未找到 GLM Key」，设置页也会给出引导。
- 团队套餐：在插件设置页填 `organization` / `project`（个人套餐留空即可）。
- 套餐类型选「自动」即可（插件会按 `type=1 / 2` 自动发现个人/团队套餐）。

可选：也可用环境变量兜底 —— `GLM_API_KEY`（或 `ZHIPU_CODING_PLAN_API_KEY`）。

## 数据源

- `GET {base}/api/monitor/usage/quota/limit` —— 套餐窗口限额与重置时间
- `GET {base}/api/monitor/token-usage/usage-detail?startTime=&endTime=&type=&usageType=MODEL` —— 按套餐的用量序列、按模型汇总与缓存命中率

其中 `{base}` 为 `https://open.bigmodel.cn`；鉴权使用 `Authorization: <裸 Key>`。个人 / 团队套餐分别以 `type=1 / 2` 自动发现并按结构去重。

## 架构

- `lib/index.js` —— Host 半：解析 `zai-coding-cn` 的凭据（`ctx.credentials`），注册 `/api/glm-quota/{snapshot,state,config}` 供数路由，90s 缓存。
- `lib/bigmodel.js` —— 数据层（限额 + 用量，Node `fetch`，无 CORS）。
- `lib/client.js` —— Client 半（浏览器 React）：注册右侧栏页签、会话头徽标、设置页、i18n、样式。
- `cordis.patch.yml` —— 作为 bundle 插入插件行；`dsh.client` 声明浏览器半。
- Key 只在 Host 进程使用，绝不下发到浏览器；客户端仅显示「是否已配置」。

## 兼容性与已知限制

- 支持的 DSH 版本：`^0.3.0-rc.1`（即 `>=0.3.0-rc.1 <0.4.0`）。`0.2.x` 已不再支持，旧版插件会被 DSH 拒绝加载。
- 右侧栏页签 API 仍属 alpha，升级大版本（如 `0.4.x`）后建议回归验证。
- 仅国内站；国际站 `z.ai`、方舟 CodePlan、Magpie 等其它 provider 不处理。
- 右侧栏为会话维度，没有会话时不显示面板。
- 团队套餐需正确填写 `organization` / `project`。

## 更新日志

见 [CHANGELOG.md](CHANGELOG.md)。最近的 `1.1.0` 为 DSH `0.3.0` 兼容性修复（放宽 `engines.dsh` 到 `^0.3.0-rc.1`），并附 [升级指南](docs/UPGRADE-1.1.0.md)。

## 开发

```text
dsh-glm-plugin/
├─ package.json          # dsh.bundle.patch + dsh.client + engines.dsh
├─ cordis.patch.yml      # 插入插件行
├─ lib/index.js          # Host 半
├─ lib/bigmodel.js       # 数据层
├─ lib/client.js         # Client 半（无构建，直接手写浏览器模块）
├─ locale/{zh,en}.json   # Plugin Manager 展示元数据
├─ assets/               # README 截图
├─ docs/DETAIL.md        # 详情页
└─ icon.svg
```

改完 `lib/*.js` 后，对已安装的插件调用 `plugin_manager set_plugin({ target: 'include:glm-quota', enabled: true })` 触发重载；浏览器端硬刷新即可看到最新 UI。


## License

MIT
