# dsh-glm-plugin · GLM quota

[简体中文](README.md) | **English**

A DeepSeek Harness (DSH) plugin: view the quota and usage trends of **Zhipu GLM Coding Plan (China site, bigmodel.cn)** in the right sidebar.

> China site only: `zai-coding-cn` (`open.bigmodel.cn`). The API key is reused from the **`zai-coding-cn`** provider already configured in **Settings → Models** — nothing to enter twice.

> **Upgrading from DSH 0.2.x to 0.3.0?** Update the plugin to `1.1.0` (or newer). Version `1.0.0` declares `engines.dsh: ^0.2.3-alpha.2`, which by SemVer excludes `0.3.0`, so DSH refuses to load it as incompatible. See the [upgrade guide](docs/UPGRADE-1.1.0.md).

![GLM quota panel: overview, personal plan, team plan](assets/panel.en.png)

## Features

- **Right sidebar "GLM quota" tab** with `Overview / Personal / Team` tabs.
  - Overview: a donut per plan plus account-wide usage trends for today and the last 7 days.
  - Plan pages: progress bars for each window (5-hour credits, weekly credits, …), used/total and reset countdown; today / 7-day / 30-day token usage, cache hit rate, a trend line chart (hourly / daily) and a per-model breakdown.
- **Session-header usage pill** (`GLM 10% / 8%`) that opens the panel.
- **Settings page** with the scope/dependency explanation, live key status, and the team plan `organization` / `project` fields (expanded by default).
- Follows the DSH light/dark theme via `--dsw-alias-*` tokens.

![Settings · GLM quota](assets/settings.en.png)

## Scope and dependency (important)

- China site only: Zhipu GLM Coding Plan on `bigmodel.cn`. The international `z.ai` site and other providers are not supported.
- The plugin stores **no key**. It reuses the credential already configured for the **`zai-coding-cn`** provider in **Settings → Models** (default reference `ZAI_CODING_CN_API_KEY`). Configure that provider first.

## Install

Requires DeepSeek Harness `^0.3.0-rc.1` (Desktop or Web).

- **From npm (recommended)**: in Plugins, choose Add plugin and enter `dsh-glm-plugin` (or `dsh-glm-plugin@latest`); equivalent to `plugin_manager install_bundle`.
- **From a local directory (development)**: add this repository directory as a plugin, or point `plugin_manager install_bundle` at it.

Then open it from the right sidebar "+" → "GLM quota", or click the `GLM xx%` pill in the session header. Settings → GLM quota shows status and team parameters.

## Before use: configure the model provider

In **Settings → Models**, configure `zai-coding-cn` (Zhipu China Coding Plan) and fill in its API key. The plugin reuses it automatically.

- No key configured: the panel shows "No GLM key found" and the settings page guides you.
- Team plan: fill `organization` / `project` in the plugin settings page (leave empty for personal plans).
- Leave plan type on "Auto" (the plugin discovers personal/team plans via `type=1 / 2`).

Optionally, the environment variable `GLM_API_KEY` (or `ZHIPU_CODING_PLAN_API_KEY`) is used as a fallback.

## Data sources

- `GET {base}/api/monitor/usage/quota/limit` — plan window limits and reset times
- `GET {base}/api/monitor/token-usage/usage-detail?startTime=&endTime=&type=&usageType=MODEL` — per-plan usage series, per-model totals and cache hit rate

`{base}` is `https://open.bigmodel.cn`; auth uses `Authorization: <raw key>`. Personal/team plans are discovered via `type=1 / 2` and de-duplicated by structure.

## Architecture

- `lib/index.js` — Host half: resolves the `zai-coding-cn` credential (`ctx.credentials`) and serves `/api/glm-quota/{snapshot,state,config}` with a 90s cache.
- `lib/bigmodel.js` — data layer (limits + usage, Node `fetch`, no CORS).
- `lib/client.js` — Client half (browser React): right-sidebar tab, header pill, settings page, i18n, styles.
- `cordis.patch.yml` — inserts the plugin row as a bundle; `dsh.client` declares the browser half.
- The key is used only in the Host process and never reaches the browser; the client only shows whether it is configured.

## Compatibility and limitations

- Supported DSH versions: `^0.3.0-rc.1` (i.e. `>=0.3.0-rc.1 <0.4.0`). `0.2.x` is no longer supported, and the old plugin is refused by DSH.
- The right-sidebar tab API is still alpha, so re-check after a major upgrade (such as `0.4.x`).
- China site only; `z.ai`, Volcano Ark CodePlan, Magpie and other providers are not handled.
- The right sidebar is per-session; no session means no panel.
- Team plans need a correct `organization` / `project`.

## Changelog

See [CHANGELOG.md](CHANGELOG.md). The latest `1.1.0` is a DSH `0.3.0` compatibility fix (widening `engines.dsh` to `^0.3.0-rc.1`) with an [upgrade guide](docs/UPGRADE-1.1.0.md).

## Development

```text
dsh-glm-plugin/
├─ package.json          # dsh.bundle.patch + dsh.client + engines.dsh
├─ cordis.patch.yml      # inserts the plugin row
├─ lib/index.js          # Host half
├─ lib/bigmodel.js       # data layer
├─ lib/client.js         # Client half (hand-written browser module, no build)
├─ locale/{zh,en}.json   # Plugin Manager metadata
├─ assets/               # README screenshots
├─ docs/DETAIL.md        # detail page
└─ icon.svg
```

After editing `lib/*.js`, call `plugin_manager set_plugin({ target: 'include:glm-quota', enabled: true })` to reload; hard-refresh the browser to see the new UI.


## License

MIT
