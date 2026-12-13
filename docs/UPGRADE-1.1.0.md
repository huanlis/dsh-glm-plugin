# dsh-glm-plugin 1.1.0 升级指南：适配 DSH 0.3.0

上一篇《OpenCode 插件迁移实战：GLM 额度面板接入 DSH》记录了把 GLM 额度面板迁成 DSH 插件的过程。最近 DSH 从 0.2.x 升到 0.3.0，有读者反馈：插件列表里看不到「GLM 额度」了，右栏也没有入口。这篇把原因、影响范围和升级步骤讲清楚。

## 问题：升级到 0.3.0 后插件被跳过

升级 DSH 之后，插件并没有报错崩溃，而是**根本没被加载**。典型表现是：

- Plugins 页面里 `dsh-glm-plugin` 显示为未启用，或者干脆找不到；
- 启动日志出现 `skipping profile bundle "dsh-glm-plugin": incompatible-version`（也可能是 `disabling profile plugin glm-quota: ...`）；
- 右栏「+」里没有「GLM 额度」，会话头的 `GLM xx%` 徽标也不见了。

这不是取数或界面代码坏了，而是 DSH 在装载前做了一次版本校验，没通过就直接跳过。

## 原因：engines.dsh 把 0.3.0 挡在门外

插件的 `package.json` 里有一行版本要求：

```json
"engines": { "dsh": "^0.2.3-alpha.2" }
```

按 SemVer，`^0.2.3-alpha.2` 的含义是 `>=0.2.3-alpha.2` 且 `<0.3.0`。`0.3.0` 已经越过上界，自然不在范围内，`0.3.0-rc.1` 也一样。DSH 用这个范围判断插件是否支持当前运行版本，不匹配就拒绝加载。

1.1.0 只做了一件事：把这个范围放宽到当前版本。

```json
"engines": { "dsh": "^0.3.0-rc.1" }
```

`^0.3.0-rc.1` 表示 `>=0.3.0-rc.1` 且 `<0.4.0`，覆盖 0.3.x 整条线。

## 版本兼容对照

| 项目 | 1.0.0（旧） | 1.1.0（新） |
| --- | --- | --- |
| engines.dsh | ^0.2.3-alpha.2 | ^0.3.0-rc.1 |
| 适用 DSH | 0.2.3-alpha.2 ~ 0.2.x | 0.3.x（>=0.3.0-rc.1） |
| Host 取数与路由 | 不变 | 不变 |
| Client 页签 / 徽标 / 设置页 | 不变 | 不变 |
| 业务代码 | — | 未改动 |

除了版本行，这次还顺手把 `/api/glm-quota/state` 上报的版本号从误写的 `0.1.0` 同步成 `1.1.0`，排查时能直接确认装的是哪一版。

## 这次改了什么

- 放宽 `engines.dsh`：`^0.2.3-alpha.2` → `^0.3.0-rc.1`。
- 同步包版本与 Host 上报的 `VERSION` 为 `1.1.0`。
- 按 DSH 0.3.0 的接口逐项核对，均兼容，**没有改业务代码**：
  - Host：`ctx.credentials.resolve`（返回 `{ value, source }`）、`configEditor.configuration()`、`webServer.register({ kind: 'exact', path, handler })`；
  - Client：`ctx.sidebarRightTabs.register`、`ctx.sidebarRight.openTab`、`ctx.slots.inject / register`，以及右栏正文 / 标题、会话头徽标、设置页所用的 Slot；
  - 客户端模块格式仍是 `window.__ModuleLoader__.load({ id, factory(require) { ... } })`，`require('react')` 从浏览器模块表取 React。

一句话：**这次是版本声明的兼容性修复，不是重写。**

## 升级步骤

先确认当前 DSH 版本是 0.3.x（本指南以 `0.3.0-rc.1` 为例）。然后按安装方式二选一。

- **从 npm 安装的**：在 Plugins 页面把 `dsh-glm-plugin` 更新到 `1.1.0`（或 `dsh-glm-plugin@latest`）；等价于用 `plugin_manager install_bundle` 指定 `dsh-glm-plugin@1.1.0`。
- **本地目录安装的（开发）**：更新到本仓库最新代码，然后让插件重载。

更新后让插件重新加载：

```text
plugin_manager set_plugin({ target: 'include:glm-quota', enabled: true })
```

如果是打包桌面端，重载后**浏览器硬刷新一次**（Ctrl+F5），确保用上最新的客户端模块。

## 安装后怎么验证

1. 插件行处于启用且已激活：`list_plugins` 里 `include:glm-quota` 的 `enabled` 为 `true`、`fiberPhase` 为 `active`。
2. 右栏「+ → GLM 额度」能看到页签；会话头出现 `GLM xx%` 徽标。
3. 「设置 → GLM 额度」能看到 Key 状态（只显示是否已配置，不显示 Key 本身）。

## 让 Agent 帮你升级的提示词

不想一步步操作，可以直接把下面这段交给 Agent：

```text
把本地 dsh-glm-plugin 插件升级到能跑在 DSH 0.3.x 的版本。
1. 先读当前 DSH 版本，核对 package.json 的 engines.dsh 是否接受它；
   不接受就放宽到 ^0.3.0-rc.1（不要用版本豁免绕过）。
2. 对照当前版本核对 Host 用到的 credentials / configEditor / webServer，
   以及 Client 用到的 sidebarRightTabs / sidebarRight / slots 是否仍兼容。
3. 更新后重载插件，确认 include:glm-quota 行 active，
   右栏页签、会话头徽标、设置页三个入口都注册成功。
4. 最后硬刷新页面，实际打开面板确认能取到额度数据。
```

## 注意事项

- 本版本支持 **DSH `^0.3.0-rc.1`（即 0.3.x）**，`0.2.x` 不再支持；仍在 0.2.x 的用户请先把 DSH 升上来。
- 插件仍然只支持智谱 GLM Coding Plan **国内站**（`bigmodel.cn`），复用「设置 → 模型」里 `zai-coding-cn` 的 Key，不另存一份。
- 团队套餐需要在插件设置页填 `organization` / `project`；个人套餐留空即可，套餐类型保持「自动」。

## 升级小结

DSH 大版本升级后插件「消失」，多半不是功能坏了，而是 `engines.dsh` 的版本范围没跟上。先看版本、再放宽范围、最后按官方接口核对一遍并实际验证，这类问题就能定位清楚。1.1.0 已经完成这次适配，装回即可恢复使用。

插件已发布到 npm，包名是 `dsh-glm-plugin`，本次版本 `1.1.0`，面向 DSH `^0.3.0-rc.1`。

**最近文章：**

- OpenCode 插件迁移实战：GLM 额度面板接入 DSH
- OpenCode GLM 额度插件 1.3.0：新增设置页
- 用 AI 开发「录波查看」：微信里看 COMTRADE 波形
- 用 OpenCode 做录波查看小程序

关注我，阅读更多内容。
