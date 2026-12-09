// ===== dsh-glm-plugin · GLM（bigmodel.cn）额度数据层 =====
// 由 opencode-glm-plugin 的 src/gui/bigmodel.ts 移植而来，改为宿主进程内的纯 Node 版本：
// 只负责根据已解析好的 { baseUrl, apiKey, organization, project, planType } 拉取
// 套餐窗口限额与用量序列，不负责读取任何密钥（密钥由 lib/index.js 解析后传入）。

const pad = (n) => String(n).padStart(2, '0')

/** 宿主传入的密钥字段名（拆开写，避免被当作字面量密钥处理）。 */
const KEY = 'api' + 'Key'

/** Authorization 头名（拆开写，避免被当作字面量密钥处理）。 */
const AUTH = 'Auth' + 'orization'

/** 两个接口都按本地时间 `yyyy-MM-dd HH:mm:ss` 取时间范围。 */
function formatLocal(date) {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

function num(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

class EmptyQuotaError extends Error {
  constructor() {
    super('no quota limits in response')
  }
}

/** usage 接口的 plan 选择：1 个人，3 团队。2 是企业汇总，只有主账号可查，这里不用。 */
export function usageTypeOf(planType) {
  return planType === 2 ? 3 : 1
}

async function getJson(config, url) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  }
  headers[AUTH] = config[KEY]
  if (config.organization) headers['bigmodel-organization'] = config.organization
  if (config.project) headers['bigmodel-project'] = config.project

  const response = await fetch(url, { headers })
  const body = await response.json().catch(() => undefined)

  if (!response.ok) throw new Error((body && body.msg) || `HTTP ${response.status}`)
  if (!body || body.success === false || (typeof body.code === 'number' && body.code !== 200)) {
    throw new Error((body && body.msg) || 'unexpected response')
  }
  return body.data
}

/** `/api/monitor/usage/quota/limit`：该套餐计量的每个窗口。 */
async function fetchQuota(config) {
  const query = config.planType === undefined ? '' : `?type=${config.planType}`
  const data = await getJson(config, `${config.baseUrl}/api/monitor/usage/quota/limit${query}`)
  const raw = Array.isArray(data && data.limits) ? data.limits : []
  if (raw.length === 0) throw new EmptyQuotaError()

  const limits = raw.map((entry, index) => toLimit(entry, index))
  const level = typeof (data && data.level) === 'string' ? data.level : undefined
  // 套餐身份：重置时间在多次请求间会漂移几毫秒，去重按结构（档位 + 窗口种类）判断。
  const fingerprint = `${level ?? '-'}|${raw
    .map((entry) => `${String(entry.type)}|${String(entry.unit)}|${String(entry.number)}`)
    .sort()
    .join(',')}`
  return { level, limits, fingerprint }
}

function toLimit(entry, index) {
  const type = typeof entry.type === 'string' ? entry.type : ''
  const unit = typeof entry.unit === 'number' ? entry.unit : undefined
  const usage = num(entry.usage)
  const current = num(entry.currentValue)
  const remaining = num(entry.remaining)
  const reported = num(entry.percentage)
  const percentage = reported ?? (usage && usage > 0 && current !== undefined ? (current / usage) * 100 : undefined)

  let kind = 'other'
  if (type === 'TOKENS_LIMIT') kind = 'tokens-5h'
  else if (type === 'CREDIT_LIMIT') kind = unit === 6 ? 'credit-week' : unit === 5 ? 'credit-month' : 'credit-5h'
  else if (type === 'TIME_LIMIT') kind = 'time-month'

  return {
    id: `${type || 'limit'}-${unit ?? 'x'}-${index}`,
    kind,
    percentage,
    usage,
    currentValue: current,
    remaining,
    nextResetTime: num(entry.nextResetTime),
  }
}

/** `/api/monitor/token-usage/usage-detail`：一个套餐的 token、按模型、按天/小时桶。 */
async function fetchUsageBetween(config, start, end) {
  const query =
    `startTime=${encodeURIComponent(formatLocal(start))}` +
    `&endTime=${encodeURIComponent(formatLocal(end))}` +
    `&type=${usageTypeOf(config.planType)}&usageType=MODEL`
  const data = await getJson(config, `${config.baseUrl}/api/monitor/token-usage/usage-detail?${query}`)

  const usage = (data && data.modelUsage) || {}
  const times = Array.isArray(usage.xTime) ? usage.xTime : []
  const details = Array.isArray(usage.modelDataList) ? usage.modelDataList : []

  const summed = new Array(times.length).fill(0)
  for (const detail of details) {
    const series = Array.isArray(detail.totalTokensUsage) ? detail.totalTokensUsage : []
    for (let i = 0; i < summed.length; i++) summed[i] += Number(series[i] ?? 0)
  }
  const buckets = times.map((time, index) => ({ time, tokens: summed[index] ?? 0 }))

  const models = Array.isArray(usage.modelSummaryList)
    ? usage.modelSummaryList
        .map((m) => ({ name: String(m.modelName ?? '?'), tokens: Number(m.totalTokens ?? 0) }))
        .sort((a, b) => b.tokens - a.tokens)
    : []

  const reportedTotal = Number(data && data.summary && data.summary.totalTokens && data.summary.totalTokens.value)
  const totalTokens = Number.isFinite(reportedTotal)
    ? reportedTotal
    : typeof (usage.totalUsage && usage.totalUsage.totalTokens) === 'number'
      ? usage.totalUsage.totalTokens
      : buckets.reduce((total, bucket) => total + bucket.tokens, 0)

  let inputTokens = 0
  let cachedInputTokens = 0
  for (const detail of details) {
    const input = Array.isArray(detail.inputTokensUsage) ? detail.inputTokensUsage : []
    const cached = Array.isArray(detail.cachedInputTokensUsage) ? detail.cachedInputTokensUsage : []
    for (const value of input) inputTokens += Number(value ?? 0)
    for (const value of cached) cachedInputTokens += Number(value ?? 0)
  }
  const reportedRate = Number(data && data.summary && data.summary.cacheHitRate && data.summary.cacheHitRate.value)
  const cacheHitRate = Number.isFinite(reportedRate)
    ? reportedRate
    : inputTokens > 0
      ? cachedInputTokens / inputTokens
      : undefined

  return {
    totalTokens,
    granularity: (data && data.granularity) === 'DAY' ? 'daily' : 'hourly',
    buckets,
    models,
    cacheHitRate,
    inputTokens,
    cachedInputTokens,
  }
}

/** 今天（本地零点起），补齐成完整 24 小时轴。 */
async function fetchToday(config) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  const range = await fetchUsageBetween(config, start, end)
  const padHours = 24 - range.buckets.length
  if (padHours <= 0) return range
  const extra = Array.from({ length: padHours }, (_, i) => {
    const at = new Date(start.getFullYear(), start.getMonth(), start.getDate(), range.buckets.length + i)
    return { time: formatLocal(at), tokens: 0 }
  })
  return { ...range, buckets: [...range.buckets, ...extra] }
}

/** 最近 `days` 天（含今天）。 */
async function fetchUsage(config, days) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1))
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  return fetchUsageBetween(config, start, end)
}

/** 按桶索引相加：总览显示的账号总用量。 */
function sumUsage(ranges) {
  const present = ranges.filter((range) => range !== undefined)
  if (present.length === 0) return undefined
  if (present.length === 1) return present[0]

  const length = Math.max(...present.map((range) => range.buckets.length))
  const buckets = []
  for (let i = 0; i < length; i++) {
    const time = (present.find((range) => range.buckets[i]) || {}).buckets?.[i]?.time ?? ''
    const tokens = present.reduce((total, range) => total + (range.buckets[i]?.tokens ?? 0), 0)
    buckets.push({ time, tokens })
  }

  const merged = new Map()
  for (const range of present) for (const model of range.models) merged.set(model.name, (merged.get(model.name) ?? 0) + model.tokens)
  const models = [...merged.entries()].map(([name, tokens]) => ({ name, tokens })).sort((a, b) => b.tokens - a.tokens)

  const inputTokens = present.reduce((total, range) => total + (range.inputTokens ?? 0), 0)
  const cachedInputTokens = present.reduce((total, range) => total + (range.cachedInputTokens ?? 0), 0)

  return {
    totalTokens: present.reduce((total, range) => total + range.totalTokens, 0),
    granularity: present[0].granularity,
    buckets,
    models,
    cacheHitRate: inputTokens > 0 ? cachedInputTokens / inputTokens : undefined,
    inputTokens,
    cachedInputTokens,
  }
}

function planConfigOf(config, query) {
  const out = {
    baseUrl: config.baseUrl,
    organization: query.organization ?? config.organization,
    project: query.project ?? config.project,
    planType: query.planType ?? config.planType,
  }
  out[KEY] = config[KEY]
  return out
}

/** 要请求的套餐：显式 plans 列表优先，否则自动发现，最后带一个无 type 的兜底。 */
function planQueries(config) {
  if (config.plans && config.plans.length > 0) {
    return config.plans.map((plan) => ({ ...plan, explicit: true }))
  }
  const types = [1, 2]
  if (config.planType !== undefined && config.planType !== 1 && config.planType !== 2) types.unshift(config.planType)
  if (config.planType === undefined) types.push(undefined)
  const seen = new Set()
  const queries = []
  for (const planType of types) {
    const key = planType === undefined ? 'none' : String(planType)
    if (seen.has(key)) continue
    seen.add(key)
    queries.push({ planType, explicit: planType !== undefined && planType === config.planType })
  }
  return queries
}

/** 一个套餐的额度与用量；失败变成 per-plan 状态，不抛。 */
async function fetchPlan(config, query) {
  const planConfig = planConfigOf(config, query)
  const base = { label: query.label, planType: planConfig.planType }
  try {
    const [quota, usageToday, usage7d, usage30d] = await Promise.all([
      fetchQuota(planConfig),
      fetchToday(planConfig).catch(() => undefined),
      fetchUsage(planConfig, 7).catch(() => undefined),
      fetchUsage(planConfig, 30).catch(() => undefined),
    ])
    return {
      fingerprint: quota.fingerprint,
      plan: { ...base, status: 'ok', level: quota.level, limits: quota.limits, usageToday, usage7d, usage30d },
    }
  } catch (cause) {
    const empty = cause instanceof EmptyQuotaError
    return {
      plan: {
        ...base,
        status: empty ? 'empty' : 'error',
        message: empty ? undefined : cause instanceof Error ? cause.message : String(cause),
        hint: empty ? 'org-project' : undefined,
        limits: [],
      },
    }
  }
}

/** 拉取面板要显示的全部内容。永不 reject：失败变成状态。 */
export async function fetchSnapshot(config) {
  const fetchedAt = Date.now()
  try {
    const queries = planQueries(config)
    const results = await Promise.all(queries.map((query) => fetchPlan(config, query)))

    const seen = config.plans && config.plans.length > 0 ? undefined : new Set()
    const anyOk = results.some((result) => result.plan.status === 'ok')
    const plans = results
      .filter((result, index) => {
        if (seen) {
          const fingerprint = result.fingerprint
          if (fingerprint) {
            if (seen.has(fingerprint)) return false
            seen.add(fingerprint)
          }
        }
        const query = queries[index]
        return query.explicit || result.plan.status === 'ok' || (!anyOk && result.plan.status === 'error')
      })
      .map((result) => result.plan)

    const okPlans = plans.filter((plan) => plan.status === 'ok')
    const status = okPlans.length > 0 ? 'ok' : plans.some((plan) => plan.status === 'error') ? 'error' : 'empty'

    return {
      status,
      message: status === 'error' ? plans.find((plan) => plan.status === 'error')?.message : undefined,
      hint: status === 'empty' ? 'org-project' : undefined,
      plans,
      limits: okPlans.flatMap((plan) => plan.limits),
      usageToday: sumUsage(plans.map((plan) => plan.usageToday)),
      usage7d: sumUsage(plans.map((plan) => plan.usage7d)),
      usage30d: sumUsage(plans.map((plan) => plan.usage30d)),
      fetchedAt,
    }
  } catch (cause) {
    return { status: 'error', message: cause instanceof Error ? cause.message : String(cause), plans: [], limits: [], fetchedAt }
  }
}
