// ===== dsh-glm-plugin · Client 半（browser 模块，bundle 版）=====
// 注册：
//   · 右侧栏「GLM 额度」页签（page 类型，guide 入口）
//   · 会话头用量徽标（conversation.session.header.actions）
//   · 设置页（settings.section）：说明只适用国内 zai-coding-cn + 复用其 Key + 团队 org/project（默认展开）
// 数据：fetch('/api/glm-quota/*')，由宿主路由供数；密钥不经过浏览器。
window.__ModuleLoader__.load({
  id: "dsh-glm-plugin",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    const React = require("react");
    function h() { return React.createElement.apply(null, arguments) }
    // 页签类型 id / slot key（拆开写，避免被当作字面量密钥处理）
    const TAB_KEY = "glm" + "-quota"

    // ---------------- i18n ----------------
    const DICT = {
      zh: {
        "panel.title": "GLM 额度",
        "guide.desc": "智谱 GLM Coding Plan 国内站额度",
        "panel.refresh": "刷新",
        "state.loading": "加载中…",
        "state.noKey": "未找到 GLM Key",
        "state.noKeyHint": "请在「设置 → 模型」中为 zai-coding-cn 提供商填入 API Key（ZAI_CODING_CN_API_KEY）。",
        "state.error": "请求失败",
        "state.empty": "服务端未返回额度数据",
        "state.emptyHint": "新版积分套餐可能需要组织/项目 ID，或该套餐在控制台无额度。",
        "section.quota": "套餐额度",
        "section.today": "今天",
        "section.7d": "最近 7 天",
        "section.30d": "最近 30 天",
        "usage.account": "账号总用量",
        "usage.tokens": "Token 用量",
        "usage.cacheRate": "缓存命中率",
        "usage.models": "按模型",
        "chart.byHour": "按小时",
        "chart.byDay": "按天",
        "usage.empty": "暂无用量数据",
        "tab.overview": "总览",
        "plan.personal": "个人套餐",
        "plan.team": "团队套餐",
        "plan.unnamed": "套餐",
        "limit.tokens-5h": "5 小时窗口",
        "limit.credit-5h": "5 小时积分",
        "limit.credit-week": "每周积分",
        "limit.credit-month": "每月积分",
        "limit.time-month": "月度工具 (MCP)",
        "limit.other": "额度",
        "state.used": "已用",
        "state.remaining": "剩余",
        "state.usedPct": "已用 {pct}%",
        "state.freePct": "可用 {pct}%",
        "state.resetIn": "{time}重置",
        "state.limited": "已限额",
        "pill.label": "GLM {pct}%",
        "foot.updated": "更新于 {time}",
        "foot.auto": "每 5 分钟自动刷新",
        "settings.title": "GLM 额度",
        "settings.description": "智谱 GLM Coding Plan 国内站（bigmodel.cn）额度面板。",
        "settings.scope.title": "适用范围",
        "settings.scope.body": "仅支持智谱 GLM Coding Plan 国内站（bigmodel.cn）。国际站 z.ai 及其它提供商暂不支持。",
        "settings.dep.title": "依赖（重要）",
        "settings.dep.body": "本插件不保存 Key，而是复用「设置 → 模型」中 zai-coding-cn 提供商已配置的 API Key（ZAI_CODING_CN_API_KEY）。请先在那里添加并填好该提供商。",
        "settings.status.title": "状态检测",
        "settings.status.ok": "已检测到 Key（来源：{source}）· {ref}",
        "settings.status.missing": "未检测到 Key · 请到「设置 → 模型」为 zai-coding-cn 填入 Key（{ref}）",
        "settings.team.title": "团队套餐参数（个人套餐无需填写）",
        "settings.org": "组织 ID",
        "settings.org.hint": "团队套餐需要；个人套餐留空即可",
        "settings.project": "项目 ID",
        "settings.project.hint": "团队套餐需要；形如 proj_…",
        "settings.reveal": "显示",
        "settings.hide": "隐藏",
        "settings.idHidden": "已隐藏，点击「显示」查看完整值",
        "settings.ok": "确定",
        "settings.planType": "套餐类型",
        "settings.planType.auto": "自动",
        "settings.planType.personal": "个人 (1)",
        "settings.planType.team": "团队 (2)",
        "settings.save": "保存",
        "settings.saved": "已保存",
        "settings.save.error": "保存失败",
        "settings.open": "打开额度面板",
        "settings.load.error": "读取状态失败",
      },
      en: {
        "panel.title": "GLM quota",
        "guide.desc": "Zhipu GLM Coding Plan (China) quota",
        "panel.refresh": "Refresh",
        "state.loading": "Loading…",
        "state.noKey": "No GLM key found",
        "state.noKeyHint": "Add the API key for the zai-coding-cn provider in Settings → Models (ZAI_CODING_CN_API_KEY).",
        "state.error": "Request failed",
        "state.empty": "No quota data returned",
        "state.emptyHint": "Newer credit plans may need organization / project IDs, or the plan has no quota.",
        "section.quota": "Plan quota",
        "section.today": "Today",
        "section.7d": "Last 7 days",
        "section.30d": "Last 30 days",
        "usage.account": "Account-wide",
        "usage.tokens": "Tokens",
        "usage.cacheRate": "Cache hit rate",
        "usage.models": "By model",
        "chart.byHour": "Hourly",
        "chart.byDay": "Daily",
        "usage.empty": "No usage data",
        "tab.overview": "Overview",
        "plan.personal": "Personal plan",
        "plan.team": "Team plan",
        "plan.unnamed": "Plan",
        "limit.tokens-5h": "5-hour window",
        "limit.credit-5h": "5-hour credits",
        "limit.credit-week": "Weekly credits",
        "limit.credit-month": "Monthly credits",
        "limit.time-month": "Monthly tools (MCP)",
        "limit.other": "Quota",
        "state.used": "Used",
        "state.remaining": "Left",
        "state.usedPct": "{pct}% used",
        "state.freePct": "{pct}% available",
        "state.resetIn": "Resets {time}",
        "state.limited": "Limited",
        "pill.label": "GLM {pct}%",
        "foot.updated": "Updated {time}",
        "foot.auto": "Auto-refresh every 5 min",
        "settings.title": "GLM quota",
        "settings.description": "Zhipu GLM Coding Plan (China, bigmodel.cn) quota panel.",
        "settings.scope.title": "Scope",
        "settings.scope.body": "China site only: Zhipu GLM Coding Plan (bigmodel.cn). The international z.ai site and other providers are not supported.",
        "settings.dep.title": "Dependency (important)",
        "settings.dep.body": "This plugin stores no key. It reuses the API key already configured for the zai-coding-cn provider in Settings → Models (ZAI_CODING_CN_API_KEY). Configure that provider first.",
        "settings.status.title": "Status",
        "settings.status.ok": "Key detected (source: {source}) · {ref}",
        "settings.status.missing": "Key not found · add it for zai-coding-cn in Settings → Models ({ref})",
        "settings.team.title": "Team plan parameters (not needed for personal plans)",
        "settings.org": "Organization ID",
        "settings.org.hint": "Required for team plans; leave empty for personal",
        "settings.project": "Project ID",
        "settings.project.hint": "Required for team plans; e.g. proj_…",
        "settings.reveal": "Show",
        "settings.hide": "Hide",
        "settings.idHidden": "Hidden — click Show to reveal the full value",
        "settings.ok": "OK",
        "settings.planType": "Plan type",
        "settings.planType.auto": "Auto",
        "settings.planType.personal": "Personal (1)",
        "settings.planType.team": "Team (2)",
        "settings.save": "Save",
        "settings.saved": "Saved",
        "settings.save.error": "Save failed",
        "settings.open": "Open quota panel",
        "settings.load.error": "Failed to load status",
      },
    }
    let activeLang = "zh"
    const i18nListeners = new Set()
    function t(key) {
      const d = DICT[activeLang] || DICT.en
      return key in d ? d[key] : key
    }
    function tf(key, vars) {
      let s = t(key)
      if (vars) for (const k in vars) s = s.split("{" + k + "}").join(String(vars[k]))
      return s
    }
    function useT() {
      const st = React.useState(0)
      React.useEffect(() => {
        const fn = () => st[1]((v) => v + 1)
        i18nListeners.add(fn)
        return () => i18nListeners.delete(fn)
      }, [])
    }

    // ---------------- 格式化 ----------------
    function fmtTokens(n) {
      if (!n || !isFinite(n)) return "0"
      const s = (v) => { const x = v.toFixed(1); return x.endsWith(".0") ? x.slice(0, -2) : x }
      if (activeLang === "en") {
        if (n >= 1e9) return s(n / 1e9) + "B"
        if (n >= 1e6) return s(n / 1e6) + "M"
        if (n >= 1e3) return s(n / 1e3) + "K"
        return String(Math.round(n))
      }
      if (n >= 1e8) return s(n / 1e8) + " 亿"
      if (n >= 1e4) return s(n / 1e4) + " 万"
      return String(Math.round(n))
    }
    function fmtCountdown(ms) {
      if (ms <= 0) return activeLang === "en" ? "soon" : "即将重置"
      const minutes = Math.round(ms / 60000)
      if (minutes < 60) return activeLang === "en" ? Math.max(1, minutes) + " min" : Math.max(1, minutes) + " 分钟"
      const hours = Math.round(minutes / 60)
      if (hours < 48) return activeLang === "en" ? hours + " h" : hours + " 小时"
      const days = Math.round(hours / 24)
      return activeLang === "en" ? days + " d" : days + " 天"
    }
    function tierOf(p) {
      if (p === undefined || p === null) return undefined
      if (p >= 95) return "danger"
      if (p >= 80) return "warn"
      return "ok"
    }
    function tierColor(tier) {
      if (tier === "danger") return "var(--dsw-alias-state-error-primary)"
      if (tier === "warn") return "var(--dsw-alias-state-warn-primary)"
      if (tier === "ok") return "var(--dsw-alias-state-success-primary)"
      return undefined
    }
    function planTitle(plan) {
      if (plan && plan.label) return plan.label
      const pt = plan && plan.planType
      return t(pt === 1 ? "plan.personal" : pt === 2 ? "plan.team" : "plan.unnamed")
    }
    function primaryPercentageOf(plan) {
      if (!plan || plan.status !== "ok") return undefined
      const order = ["tokens-5h", "credit-5h", "credit-week", "credit-month", "time-month", "other"]
      for (const kind of order) {
        const limit = (plan.limits || []).find((e) => e.kind === kind)
        if (limit && limit.percentage !== undefined) return limit.percentage
      }
      const any = (plan.limits || []).find((e) => e.percentage !== undefined)
      return any ? any.percentage : undefined
    }
    function headlines(snap) {
      const out = []
      for (const plan of (snap && snap.plans) || []) {
        const pct = primaryPercentageOf(plan)
        if (pct !== undefined) out.push({ plan, pct })
      }
      return out
    }
    function clock(at) {
      try { return new Date(at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) } catch (e) { return "" }
    }

    // ---------------- 共享快照 store ----------------
    let snapCache = null
    let snapBusy = false
    const snapSubs = new Set()
    function notifySnap() { for (const fn of snapSubs) { try { fn() } catch (e) {} } }
    function loadSnap(force) {
      if (snapBusy) return
      snapBusy = true
      fetch("/api/glm-quota/snapshot" + (force ? "?force=1" : ""), { cache: "no-store" })
        .then((r) => r.json())
        .then((j) => { snapCache = j })
        .catch((e) => {
          if (!snapCache) snapCache = { status: "error", message: String(e), plans: [], limits: [], fetchedAt: Date.now() }
        })
        .finally(() => { snapBusy = false; notifySnap() })
    }
    function useSnapshot() {
      const st = React.useState(snapCache)
      React.useEffect(() => {
        const fn = () => st[1](snapCache)
        snapSubs.add(fn)
        return () => { snapSubs.delete(fn) }
      }, [])
      return st[0]
    }

    // ---------------- 组件 ----------------
    function StatusCard(props) {
      useT()
      const hint = props.kind === "no-key" ? t("state.noKeyHint") : props.kind === "empty" ? t("state.emptyHint") : undefined
      const text = props.kind === "loading" ? t("state.loading") : props.kind === "no-key" ? t("state.noKey") : props.kind === "empty" ? t("state.empty") : t("state.error")
      return h("div", { className: "gq-card" },
        h("div", { className: "gq-status" + (props.kind === "error" ? " gq-status-error" : "") },
          h("div", { className: "gq-status-title" }, text),
          props.message ? h("div", { className: "gq-status-detail" }, props.message) : null,
          hint ? h("div", { className: "gq-status-detail" }, hint) : null))
    }

    function Donut(props) {
      const pct = primaryPercentageOf(props.plan)
      const color = tierColor(tierOf(pct)) || "var(--dsw-alias-brand-primary)"
      const radius = 24
      const circumference = 2 * Math.PI * radius
      const value = Math.min(100, Math.max(0, pct || 0))
      const dash = ((value / 100) * circumference).toFixed(2) + " " + circumference.toFixed(2)
      return h("div", { className: "gq-donut" + (props.plan.status !== "ok" ? " gq-donut-off" : "") },
        h("svg", { viewBox: "0 0 64 64", role: "img" },
          h("circle", { className: "gq-donut-track", cx: 32, cy: 32, r: radius }),
          h("circle", { className: "gq-donut-value", cx: 32, cy: 32, r: radius, style: { stroke: color, strokeDasharray: dash }, transform: "rotate(-90 32 32)" }),
          h("text", { className: "gq-donut-text", x: 32, y: 37, textAnchor: "middle" }, pct !== undefined ? Math.round(pct) + "%" : "—")),
        h("span", { className: "gq-donut-name" }, planTitle(props.plan)))
    }

    function LimitRow(props) {
      useT()
      const limit = props.limit
      const pct = limit.percentage
      const color = tierColor(tierOf(pct)) || "var(--dsw-alias-brand-primary)"
      let sub = ""
      if (limit.currentValue !== undefined && limit.usage !== undefined && limit.usage > 0) {
        sub = t("state.used") + " " + fmtTokens(limit.currentValue) + " / " + fmtTokens(limit.usage)
      } else if (limit.remaining !== undefined && limit.usage !== undefined && limit.usage > 0) {
        sub = t("state.remaining") + " " + fmtTokens(limit.remaining)
      } else if (pct !== undefined) {
        sub = tf("state.freePct", { pct: 100 - Math.round(pct) })
      }
      const reset = limit.nextResetTime ? tf("state.resetIn", { time: fmtCountdown(limit.nextResetTime - props.now) }) : ""
      return h("div", { className: "gq-limit" },
        h("div", { className: "gq-limit-head" },
          h("span", { className: "gq-limit-name" }, t("limit." + limit.kind)),
          h("span", { className: "gq-limit-pct", style: { color: color } }, pct !== undefined ? tf("state.usedPct", { pct: Math.round(pct) }) : "—")),
        h("div", { className: "gq-bar", role: "progressbar" },
          h("div", { className: "gq-fill", style: { width: Math.min(100, Math.max(0, pct || 0)) + "%", background: color } })),
        h("div", { className: "gq-sub" },
          h("span", null, sub || " "),
          reset ? h("span", null, reset) : null))
    }

    function PlanCard(props) {
      useT()
      const plan = props.plan
      const limited = (plan.limits || []).some((l) => (l.percentage || 0) >= 100)
      return h("section", { className: "gq-card" },
        h("div", { className: "gq-card-title" },
          planTitle(plan),
          plan.level ? h("span", { className: "gq-level" }, plan.level) : null,
          limited ? h("span", { className: "gq-flag" }, t("state.limited")) : null),
        plan.status === "ok"
          ? h("div", null, (plan.limits || []).map((limit, i) => h(LimitRow, { key: i, limit: limit, now: props.now })))
          : h("div", { className: "gq-status" + (plan.status === "error" ? " gq-status-error" : "") },
              h("div", { className: "gq-status-title" }, plan.status === "empty" ? t("state.empty") : t("state.error")),
              plan.message ? h("div", { className: "gq-status-detail" }, plan.message) : null,
              plan.hint ? h("div", { className: "gq-status-detail" }, t("state.emptyHint")) : null))
    }

    function tickLabel(time, hourTicks) {
      if (hourTicks) {
        const hour = String(time).slice(11, 16)
        return hour || shortDate(time)
      }
      return shortDate(time)
    }
    function shortDate(time) {
      const day = String(time).slice(5, 10)
      return day.indexOf("-") >= 0 ? day.replace("-", "/") : day
    }

    /** 趋势折线/面积图：y 轴网格线带刻度，x 轴时间刻度，桶按比例画平滑曲线。 */
    function Chart(props) {
      const buckets = props.buckets || []
      const n = buckets.length
      const max = Math.max(1, ...buckets.map((b) => b.tokens))
      const minSpan = (props.span && props.span.minSpan) || 1
      const viewWidth = Math.max(n, minSpan)
      const points = buckets.map((b, i) => ({ x: i + 0.5, y: 100 - Math.max(b.tokens > 0 ? 1.5 : 0, (b.tokens / max) * 97) }))
      function linePath() {
        if (points.length < 2) return ""
        let d = "M " + points[0].x.toFixed(2) + " " + points[0].y.toFixed(2)
        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1], cur = points[i]
          const midX = ((prev.x + cur.x) / 2).toFixed(2)
          d += " C " + midX + " " + prev.y.toFixed(2) + ", " + midX + " " + cur.y.toFixed(2) + ", " + cur.x.toFixed(2) + " " + cur.y.toFixed(2)
        }
        return d
      }
      function areaPath() {
        if (points.length < 2) return ""
        return linePath() + " L " + points[points.length - 1].x.toFixed(2) + " 100 L " + points[0].x.toFixed(2) + " 100 Z"
      }
      const yTicks = [
        { top: "0%", label: fmtTokens(max) },
        { top: "50%", label: fmtTokens(max / 2) },
        { top: "100%", label: "0" },
      ]
      const positions = n === 0 ? [] : n < 8 ? (n === 1 ? [0] : [0, n - 1]) : [0, Math.round((n - 1) / 3), Math.round(((n - 1) * 2) / 3), n - 1]
      const xTicks = []
      const seenPos = new Set()
      for (const idx of positions) {
        if (seenPos.has(idx)) continue
        seenPos.add(idx)
        xTicks.push({ idx: idx, label: tickLabel(buckets[idx].time, props.span && props.span.hourTicks) })
      }
      return h("div", { className: "gq-chart" },
        h("div", { className: "gq-plot" },
          h("div", { className: "gq-gutter" },
            yTicks.map((tk, i) => h("span", { key: i, className: "gq-ylabel", style: { top: tk.top } }, tk.label))),
          h("div", { className: "gq-area" },
            yTicks.map((tk, i) => h("span", { key: i, className: "gq-gridline", style: { top: tk.top } })),
            h("svg", { className: "gq-svg", viewBox: "0 0 " + viewWidth + " 100", preserveAspectRatio: "none", "aria-hidden": "true" },
              n >= 2 ? h("path", { className: "gq-line-fill", d: areaPath() }) : null,
              n >= 2 ? h("path", { className: "gq-line", d: linePath() }) : null,
              n === 1 ? h("rect", { x: points[0].x - 0.41, y: points[0].y, width: 0.82, height: 100 - points[0].y, rx: 0.25, fill: "currentColor" }) : null))),
        h("div", { className: "gq-xlabels" },
          xTicks.map((tk, i) => h("span", { key: i }, tk.label))))
    }

    function UsageBlock(props) {
      useT()
      const range = props.range
      const has = !!range && range.totalTokens > 0
      const byDay = !!range && range.granularity === "daily"
      const cacheRate = range && range.cacheHitRate !== undefined ? Math.round(range.cacheHitRate * 100) : undefined
      const models = (range && range.models) || []
      const maxModel = models.length ? models[0].tokens : 0
      const showModels = props.models !== false
      const gran = (props.scope ? props.scope + " · " : "") + (byDay ? t("chart.byDay") : t("chart.byHour"))
      return h("section", { className: "gq-card" },
        h("div", { className: "gq-card-row" },
          h("div", { className: "gq-card-title" }, props.title),
          has ? h("span", { className: "gq-gran" }, gran) : null),
        has
          ? h("div", null,
              h("div", { className: "gq-totals" },
                h("div", { className: "gq-total" }, h("b", null, fmtTokens(range.totalTokens)), h("span", null, t("usage.tokens"))),
                cacheRate !== undefined ? h("div", { className: "gq-total" }, h("b", null, cacheRate + "%"), h("span", null, t("usage.cacheRate"))) : null),
              h(Chart, { buckets: range.buckets, span: props.chart }),
              showModels && models.length > 0
                ? h("div", { className: "gq-models" },
                    h("div", { className: "gq-models-title" }, t("usage.models")),
                    models.slice(0, 5).map((m) =>
                      h("div", { key: m.name, className: "gq-model" },
                        h("div", { className: "gq-model-head" },
                          h("span", { className: "gq-model-name", title: m.name }, m.name),
                          h("span", { className: "gq-model-tokens" }, fmtTokens(m.tokens))),
                        h("span", { className: "gq-model-bar" },
                          h("span", { className: "gq-model-fill", style: { width: (maxModel > 0 ? Math.max(2, Math.round(100 * m.tokens / maxModel)) : 0) + "%" } })))))
                : null)
          : h("div", { className: "gq-none" }, t("usage.empty")))
    }

    function Foot(props) {
      useT()
      return h("footer", { className: "gq-foot" }, tf("foot.updated", { time: clock(props.at) }) + " · " + t("foot.auto"))
    }

    function OverviewPage(props) {
      useT()
      const snap = props.snap
      return h("div", { className: "gq-body" },
        h("section", { className: "gq-card" },
          h("div", { className: "gq-card-title" }, t("section.quota")),
          h("div", { className: "gq-donuts" }, (snap.plans || []).map((plan, i) => h(Donut, { key: i, plan: plan })))),
        h(UsageBlock, { title: t("section.today"), range: snap.usageToday, models: false, scope: t("usage.account"), chart: { minSpan: 24, hourTicks: true } }),
        h(UsageBlock, { title: t("section.7d"), range: snap.usage7d, models: false, scope: t("usage.account") }),
        h(Foot, { at: snap.fetchedAt }))
    }

    function PlanPage(props) {
      useT()
      const plan = props.plan
      const snap = props.snap
      return h("div", { className: "gq-body" },
        h(PlanCard, { plan: plan, now: props.now }),
        h(UsageBlock, { title: t("section.today"), range: plan.usageToday, chart: { minSpan: 24, hourTicks: true } }),
        h(UsageBlock, { title: t("section.7d"), range: plan.usage7d }),
        h(UsageBlock, { title: t("section.30d"), range: plan.usage30d }),
        h(Foot, { at: snap.fetchedAt }))
    }

    function Panel() {
      useT()
      const snap = useSnapshot()
      const tabSt = React.useState(0)
      const tab = tabSt[0], setTab = tabSt[1]
      const nowSt = React.useState(Date.now())
      const now = nowSt[0], setNow = nowSt[1]
      React.useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(id)
      }, [])
      const plans = (snap && snap.plans) || []
      const selected = tab >= 1 ? plans[tab - 1] : undefined
      const header = h("header", { className: "gq-head" },
        h("span", { className: "gq-title" }, t("panel.title")),
        snap && snap.status === "ok"
          ? h("div", { className: "gq-tabs" },
              h("button", { type: "button", className: "gq-tab" + (tab === 0 ? " gq-active" : ""), onClick: () => setTab(0) }, t("tab.overview")),
              plans.map((plan, i) => h("button", { key: i, type: "button", className: "gq-tab" + (tab === i + 1 ? " gq-active" : ""), onClick: () => setTab(i + 1) }, planTitle(plan))))
          : null,
        h("button", { type: "button", className: "gq-refresh", title: t("panel.refresh"), onClick: () => loadSnap(true) }, "⟳"))
      let body
      if (!snap) body = h(StatusCard, { kind: "loading" })
      else if (snap.status === "ok") body = selected ? h(PlanPage, { plan: selected, snap: snap, now: now }) : h(OverviewPage, { snap: snap })
      else body = h(StatusCard, { kind: snap.status, message: snap.message })
      return h("div", { className: "gq-root" }, header, body)
    }

    function HeaderPill(props) {
      useT()
      const snap = useSnapshot()
      const heads = headlines(snap)
      const label = heads.length === 0 ? t("panel.title") : heads.length === 1 ? tf("pill.label", { pct: Math.round(heads[0].pct) }) : "GLM " + heads.map((x) => Math.round(x.pct) + "%").join(" / ")
      return h("button", { type: "button", className: "gq-pill", title: t("panel.title"), onClick: props.openPanel }, label)
    }

    function SettingsPage(props) {
      useT()
      const stSt = React.useState(null)
      const state = stSt[0], setState = stSt[1]
      const errSt = React.useState(null)
      const error = errSt[0], setError = errSt[1]
      const orgSt = React.useState("")
      const org = orgSt[0], setOrg = orgSt[1]
      const projSt = React.useState("")
      const proj = projSt[0], setProj = projSt[1]
      const ptSt = React.useState("0")
      const pt = ptSt[0], setPt = ptSt[1]
      const msgSt = React.useState(null)
      const msg = msgSt[0], setMsg = msgSt[1]
      const busySt = React.useState(false)
      const busy = busySt[0], setBusy = busySt[1]
      React.useEffect(() => {
        fetch("/api/glm-quota/state", { cache: "no-store" })
          .then((r) => r.json())
          .then((s) => {
            setState(s)
            setOrg(s.config ? s.config.organization : "")
            setProj(s.config ? s.config.project : "")
            setPt(String(s.config ? s.config.planType : 0))
          })
          .catch((e) => setError(String(e)))
      }, [])
      function save() {
        setBusy(true)
        setMsg(null)
        fetch("/api/glm-quota/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ organization: org, project: proj, planType: Number(pt) }),
        })
          .then((r) => r.json())
          .then((s) => { setState(s); setMsg({ ok: true, text: t("settings.saved") }) })
          .catch((e) => setMsg({ ok: false, text: t("settings.save.error") + "：" + String(e) }))
          .finally(() => setBusy(false))
      }
      const statusLine = () => {
        if (!state) return null
        if (state.key && state.key.present) return tf("settings.status.ok", { source: state.key.source, ref: state.key.ref })
        return tf("settings.status.missing", { ref: state.key ? state.key.ref : "ZAI_CODING_CN_API_KEY" })
      }
      const ok = state && state.key && state.key.present
      return h("div", { className: "gq-settings" },
        h("h2", { className: "gq-settings-title" }, t("settings.title")),
        h("p", { className: "gq-settings-desc" }, t("settings.description")),
        h("section", { className: "gq-card" },
          h("div", { className: "gq-card-title" }, t("settings.scope.title")),
          h("p", { className: "gq-settings-p" }, t("settings.scope.body")),
          h("div", { className: "gq-card-title", style: { marginTop: "10px" } }, t("settings.dep.title")),
          h("p", { className: "gq-settings-p" }, t("settings.dep.body")),
          h("div", { className: "gq-card-title", style: { marginTop: "10px" } }, t("settings.status.title")),
          error
            ? h("p", { className: "gq-settings-bad" }, t("settings.load.error") + "：" + error)
            : h("p", { className: "gq-settings-status " + (ok ? "gq-settings-good" : "gq-settings-bad") }, statusLine()),
          h("div", { className: "gq-settings-actions" },
            h("button", { type: "button", className: "gq-btn", onClick: props.openPanel }, t("settings.open")),
            h("button", { type: "button", className: "gq-btn gq-btn-primary", disabled: busy, onClick: save }, busy ? "…" : t("settings.save"))),
          msg ? h("p", { className: ok === false ? "gq-settings-bad" : "gq-settings-status" }, msg.text) : null),
        h("section", { className: "gq-card" },
          h("div", { className: "gq-card-title" }, t("settings.team.title")),
          h(IdField, {
            label: t("settings.org"),
            value: org,
            placeholder: "org-…",
            hint: t("settings.org.hint"),
            onChange: setOrg,
          }),
          h(IdField, {
            label: t("settings.project"),
            value: proj,
            placeholder: "proj_…",
            hint: t("settings.project.hint"),
            onChange: setProj,
          }),
          h("div", { className: "gq-field" },
            h("label", null, t("settings.planType")),
            h("select", { className: "gq-input", value: pt, onChange: (e) => setPt(e.target.value) },
              h("option", { value: "0" }, t("settings.planType.auto")),
              h("option", { value: "1" }, t("settings.planType.personal")),
              h("option", { value: "2" }, t("settings.planType.team"))))))
    }

    /** 组织 / 项目 ID：默认只显示前 10 位，其余用点隐藏；右侧按钮切换完整值。 */
    function maskId(value) {
      const s = String(value || "")
      if (s.length <= 10) return s
      return s.slice(0, 10) + "•".repeat(Math.min(16, s.length - 10))
    }

    function IdField(props) {
      useT()
      const revSt = React.useState(false)
      const revealed = revSt[0], setRevealed = revSt[1]
      const editSt = React.useState(false)
      const editing = editSt[0], setEditing = editSt[1]
      const draftSt = React.useState("")
      const draft = draftSt[0], setDraft = draftSt[1]
      const value = String(props.value || "")
      const shown = revealed ? value : maskId(value)

      function beginEdit() {
        setDraft(value)
        setEditing(true)
      }
      function commit() {
        props.onChange(draft.trim())
        setEditing(false)
      }
      function cancel() {
        setEditing(false)
      }

      const body = editing
        ? h("input", {
            className: "gq-input",
            value: draft,
            placeholder: props.placeholder,
            autoFocus: true,
            onInput: (e) => setDraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") commit()
              else if (e.key === "Escape") cancel()
            },
          })
        : h("button", {
            type: "button",
            className: "gq-input gq-idbox" + (revealed ? " gq-idbox-revealed" : ""),
            title: revealed ? t("settings.hide") : t("settings.idHidden"),
            onClick: beginEdit,
          },
            value
              ? h("span", { className: "gq-idtext" }, shown)
              : h("span", { className: "gq-idempty" }, props.placeholder))

      return h("div", { className: "gq-field" },
        h("label", null, props.label),
        h("div", { className: "gq-idrow" },
          body,
          editing
            ? h("button", { type: "button", className: "gq-idbtn gq-idbtn-primary", onClick: commit }, t("settings.ok"))
            : h("button", {
                type: "button",
                className: "gq-idbtn",
                onClick: () => setRevealed((v) => !v),
                title: revealed ? t("settings.hide") : t("settings.reveal"),
              }, revealed ? t("settings.hide") : t("settings.reveal"))),
        h("span", { className: "gq-hint" }, props.hint))
    }

    // ---------------- 样式（主题 token，随明暗切换）----------------
    const CSS = [
      ".gq-root{display:flex;flex-direction:column;height:100%;min-height:0;color:var(--dsw-alias-label-primary);font-size:13px}",
      ".gq-head{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}",
      ".gq-title{font-weight:600;flex:none}",
      ".gq-tabs{flex:1 1 auto;min-width:0;display:flex;gap:4px;flex-wrap:wrap;justify-content:center}",
      ".gq-tab{border:none;background:none;color:inherit;opacity:.55;font-size:12px;padding:3px 7px;border-radius:6px;cursor:pointer}",
      ".gq-tab.gq-active{opacity:1;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary)}",
      ".gq-refresh{margin-left:auto;border:none;background:none;color:inherit;border-radius:6px;padding:2px 6px;cursor:pointer;font-size:15px;line-height:1.2;opacity:.65}",
      ".gq-refresh:hover{opacity:1}",
      ".gq-body{padding:10px;overflow:auto;min-height:0}",
      ".gq-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px;margin-bottom:10px;background:var(--dsw-alias-bg-layer-1)}",
      ".gq-card-title{font-weight:600;display:flex;align-items:center;gap:6px}",
      ".gq-card-row{display:flex;justify-content:space-between;align-items:center;gap:8px}",
      ".gq-gran{font-size:11px;color:var(--dsw-alias-label-secondary)}",
      ".gq-level{font-size:11px;padding:0 6px;border-radius:6px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary)}",
      ".gq-flag{font-size:11px;padding:0 6px;border-radius:6px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,transparent);color:var(--dsw-alias-state-error-primary)}",
      ".gq-donuts{display:flex;flex-wrap:wrap;gap:28px;margin-top:10px;justify-content:center}",
      ".gq-donut{display:flex;flex-direction:column;align-items:center;gap:4px;width:80px}",
      ".gq-donut svg{width:64px;height:64px}",
      ".gq-donut-off{opacity:.4}",
      ".gq-donut-track{fill:none;stroke:var(--dsw-alias-border-l1);stroke-width:8}",
      ".gq-donut-value{fill:none;stroke-width:8;stroke-linecap:round}",
      ".gq-donut-text{fill:var(--dsw-alias-label-primary);font-size:15px;font-weight:700}",
      ".gq-donut-name{font-size:11px;color:var(--dsw-alias-label-secondary);text-align:center}",
      ".gq-limit{margin-top:10px}",
      ".gq-limit-head{display:flex;justify-content:space-between;font-size:12px}",
      ".gq-limit-name{color:var(--dsw-alias-label-secondary)}",
      ".gq-limit-pct{font-weight:600}",
      ".gq-bar{height:8px;border-radius:4px;background:var(--dsw-alias-border-l1);overflow:hidden;margin-top:5px}",
      ".gq-fill{height:100%;border-radius:4px}",
      ".gq-sub{display:flex;justify-content:space-between;font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:4px;gap:8px}",
      ".gq-totals{display:flex;gap:18px;margin-top:8px}",
      ".gq-total{display:flex;flex-direction:column}",
      ".gq-total b{font-size:18px}",
      ".gq-total span{font-size:11px;color:var(--dsw-alias-label-secondary)}",
      ".gq-chart{margin-top:10px}",
      ".gq-plot{display:flex;gap:6px}",
      ".gq-gutter{position:relative;width:38px;height:110px;flex:none}",
      ".gq-ylabel{position:absolute;right:0;transform:translateY(-50%);font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap}",
      ".gq-area{position:relative;flex:1;height:110px;border-bottom:1px solid var(--dsw-alias-border-l1)}",
      ".gq-gridline{position:absolute;left:0;right:0;height:0;border-top:1px dashed color-mix(in srgb,var(--dsw-alias-border-l1) 70%,transparent)}",
      ".gq-svg{position:absolute;left:0;top:0;width:100%;height:100%;color:var(--dsw-alias-brand-primary);overflow:visible}",
      ".gq-line-fill{fill:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);stroke:none}",
      ".gq-line{fill:none;stroke:var(--dsw-alias-brand-primary);stroke-width:1.4;vector-effect:non-scaling-stroke}",
      ".gq-xlabels{display:flex;justify-content:space-between;margin-left:44px;margin-top:4px;font-size:10px;color:var(--dsw-alias-label-secondary)}",
      ".gq-models{margin-top:10px}",
      ".gq-models-title{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:6px}",
      ".gq-model{margin-bottom:6px}",
      ".gq-model-head{display:flex;justify-content:space-between;font-size:12px;gap:8px}",
      ".gq-model-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".gq-model-bar{display:block;height:5px;border-radius:3px;background:var(--dsw-alias-border-l1);overflow:hidden;margin-top:3px}",
      ".gq-model-fill{display:block;height:100%;border-radius:3px;background:var(--dsw-alias-brand-primary)}",
      ".gq-none{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:6px}",
      ".gq-status{padding:4px 0}",
      ".gq-status-title{font-weight:600}",
      ".gq-status-detail{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:4px}",
      ".gq-status-error .gq-status-title{color:var(--dsw-alias-state-error-primary)}",
      ".gq-foot{font-size:11px;color:var(--dsw-alias-label-secondary);text-align:center;padding:6px 0}",
      ".gq-pill{border:1px solid var(--dsw-alias-border-l1);background:none;color:inherit;border-radius:999px;padding:2px 9px;font-size:12px;cursor:pointer}",
      ".gq-pill:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}",
      ".gq-settings{padding:12px;max-width:720px;overflow:auto;color:var(--dsw-alias-label-primary)}",
      ".gq-settings-title{font-size:18px;font-weight:600;margin:0 0 4px}",
      ".gq-settings-desc{font-size:12px;color:var(--dsw-alias-label-secondary);margin:0 0 12px}",
      ".gq-settings-p{font-size:13px;color:var(--dsw-alias-label-secondary);margin:4px 0;line-height:1.5}",
      ".gq-settings-status{font-size:13px;margin:6px 0}",
      ".gq-settings-good{color:var(--dsw-alias-state-success-primary)}",
      ".gq-settings-bad{color:var(--dsw-alias-state-error-primary)}",
      ".gq-settings-actions{display:flex;gap:8px;margin-top:10px}",
      ".gq-btn{border:1px solid var(--dsw-alias-border-l1);background:none;color:inherit;border-radius:6px;padding:5px 12px;font-size:13px;cursor:pointer}",
      ".gq-btn-primary{background:var(--dsw-alias-brand-primary);color:#fff;border-color:transparent}",
      ".gq-btn:disabled{opacity:.5;cursor:default}",
      ".gq-field{display:flex;flex-direction:column;gap:4px;margin-top:10px}",
      ".gq-field label{font-size:12px;font-weight:600}",
      ".gq-input{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);color:inherit;border-radius:6px;padding:6px 8px;font-size:13px;width:100%;box-sizing:border-box}",
      ".gq-hint{font-size:11px;color:var(--dsw-alias-label-secondary)}",
      ".gq-idrow{display:flex;gap:8px;align-items:stretch}",
      ".gq-idbox{flex:1 1 auto;min-width:0;text-align:left;cursor:text;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:.2px}",
      ".gq-idbox-revealed{letter-spacing:0}",
      ".gq-idtext{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}",
      ".gq-idempty{display:block;color:var(--dsw-alias-label-secondary)}",
      ".gq-idbtn{flex:none;border:1px solid var(--dsw-alias-border-l1);background:none;color:inherit;border-radius:6px;padding:5px 10px;font-size:12px;cursor:pointer;white-space:nowrap}",
      ".gq-idbtn:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}",
      ".gq-idbtn-primary{background:var(--dsw-alias-brand-primary);color:#fff;border-color:transparent}",
    ].join("\n")
    let styleEl = null
    function ensureStyles() {
      if (styleEl !== null || typeof document === "undefined") return
      styleEl = document.createElement("style")
      styleEl.textContent = CSS
      document.head.appendChild(styleEl)
    }
    function removeStyles() {
      if (styleEl !== null && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl)
      styleEl = null
    }

    // ---------------- 注册 ----------------
    exports.inject = ["slots", "sidebarRightTabs", "sidebarRight"]
    exports.apply = (ctx) => {
      // 语言跟随 DSH locale
      const locale = ctx.get("locale")
      if (locale !== undefined) {
        try {
          const snap = locale.getLocale()
          activeLang = snap && snap.active === "zh" ? "zh" : "en"
        } catch (e) { /* keep default */ }
        ctx.effect(() => locale.subscribe(() => {
          try {
            const snap = locale.getLocale()
            activeLang = snap && snap.active === "zh" ? "zh" : "en"
          } catch (e) { /* keep current */ }
          for (const fn of i18nListeners) fn()
        }))
      }
      ensureStyles()
      ctx.effect(() => () => removeStyles())

      const slots = ctx.get("slots")
      const sb = ctx.get("sidebarRight")
      const tabs = ctx.get("sidebarRightTabs")
      const openPanel = () => {
        try { if (sb && typeof sb.openTab === "function") sb.openTab("glm-quota") } catch (e) { /* noop */ }
      }

      // 单一轮询：首次加载 + 5 分钟一次
      void loadSnap(false)
      ctx.effect(() => {
        const id = setInterval(() => loadSnap(false), 5 * 60 * 1000)
        return () => clearInterval(id)
      })

      // 右侧栏页签类型（page 类型）+ 正文/标题/guide
      if (tabs && typeof tabs.register === "function") {
        ctx.effect(() => tabs.register({
          id: "glm-quota",
          kind: "glm-quota",
          title: () => t("panel.title"),
          // DSH 规范：guide 的 title/description 必须是函数（thunk），不是字符串
          guide: [{ id: "glm-quota", order: 100, title: () => t("panel.title"), description: () => t("guide.desc") }],
        }))
        if (slots && typeof slots.inject === "function") {
          ctx.effect(() => slots.inject("sidebar.right.pane.tab", () =>
            slots.register({ name: "sidebar.right.pane.tab", key: TAB_KEY }, function () { return h(Panel) })))
          ctx.effect(() => slots.inject("sidebar.right.pane.tab.title", () =>
            slots.register({ name: "sidebar.right.pane.tab.title", key: TAB_KEY }, function () { return h("span", null, t("panel.title")) })))
        }
      }

      if (slots && typeof slots.inject === "function") {
        // 会话头用量徽标
        ctx.effect(() => slots.inject("conversation.session.header.actions", () =>
          slots.register({ name: "conversation.session.header.actions", id: "glm-quota", order: 50, label: () => t("panel.title") }, function () { return h(HeaderPill, { openPanel: openPanel }) })))
        // 设置页
        ctx.effect(() => slots.inject("settings.section", () =>
          slots.register({ name: "settings.section", id: "glm-quota", order: 25, label: () => t("settings.title") }, function () { return h(SettingsPage, { openPanel: openPanel }) })))
      }
    }
    return module.exports
  }
})
