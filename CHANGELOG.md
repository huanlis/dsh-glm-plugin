# Changelog

本插件遵循 [Keep a Changelog](https://keepachangelog.com/) 与语义化版本。

## [1.0.0] - 2026-12-08

首个可发布版本（迁移自 opencode-glm-plugin）。

### Added
- 右侧栏「GLM 额度」页签：总览 / 个人套餐 / 团队套餐。
- 会话头用量徽标（`GLM 10% / 8%`），点击打开面板。
- 设置页：适用范围与依赖说明、Key 状态检测、团队套餐 `organization` / `project`（默认展开）。
- 组织 ID / 项目 ID 默认只显示前 10 位、其余用点隐藏，右侧「显示 / 隐藏」按钮可切换完整值；点击输入框可编辑（回车确认、Esc 取消）。
- 复用「设置 → 模型」中 `zai-coding-cn` 的 Key（`ZAI_CODING_CN_API_KEY`），零二次配置；`GLM_API_KEY` 环境变量兜底。
- 额度环形图、窗口进度条与重置倒计时、今天 / 7 天 / 30 天用量、趋势折线图（按小时 / 按天）、按模型分解、缓存命中率。
- 中英文 README（含真实界面截图）与 Plugin Manager 详情页（本地化详情文档 + 特性截图）。

### Fixed
- 套餐类型为「自动(0)」时被误当作 `type=0` 查询，导致接口返回 `System error` 并多出一个错误套餐页签 —— 现只认 `1/2`，其它视为自动（不传 type）。
- 右侧栏 guide 条目字段不规范（`title`/`description` 必须是函数）导致指南页渲染崩溃、右栏空白 —— 已按规范修正。
- 窄宽度下顶部页签与标题重叠 —— 改为弹性换行布局。

### Notes
- 仅支持智谱 GLM Coding Plan **国内站**（bigmodel.cn）；依赖模型中 `zai-coding-cn` 提供商的配置。
