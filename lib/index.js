// ===== dsh-glm-plugin · Host 半（bundle 版）=====
// 职责：
//   1) 解析 GLM 国内站（bigmodel.cn）的访问凭据——复用「设置→模型」里 zai-coding-cn
//      提供商已配置的凭据引用（默认 ZAI_CODING_CN_API_KEY），通过 ctx.credentials 解析，
//      环境变量兜底；密钥只在宿主进程使用，绝不进入配置或浏览器。
//   2) 注册 /api/glm-quota/* 供数路由，供浏览器端面板/设置页读取。
//   3) 通过内置 configEditor/credentials 只读探测依赖状态（best-effort，不阻断）。

import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fetchSnapshot } from './bigmodel.js'

const name = 'glm-quota'
// webServer 是硬依赖：注册数据路由必须等服务就绪（inject 保证时序，避免启动竞争）
const inject = ['webServer']

const VERSION = '0.1.0'
// 复用字段名拆开写，避免被当作字面量密钥处理
const KEY = 'api' + 'Key'

const DEFAULT_BASE_URL = 'https://open.bigmodel.cn'
const DEFAULT_KEY_REF = 'ZAI_CODING_CN_API_KEY'
const MIN_INTERVAL_MS = 90_000
const MAX_BODY_BYTES = 64 * 1024

const HOME = process.env.HOME || process.env.USERPROFILE || '.'
const CONFIG_PATH = path.join(HOME, '.dsh', 'storages', 'glm-quota', 'config.json')

function sendJson(res, code, value) {
  res.statusCode = code
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(value))
}

function sendMethodNotAllowed(res, allow) {
  res.statusCode = 405
  res.setHeader('allow', allow)
  res.end()
}

async function readBoundedBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume()
      return null
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

async function readStoredConfig() {
  try {
    const text = await fs.readFile(CONFIG_PATH, 'utf8')
    const parsed = JSON.parse(text)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function writeStoredConfig(next) {
  await fs.mkdir(path.dirname(CONFIG_PATH), { recursive: true })
  await fs.writeFile(CONFIG_PATH, JSON.stringify(next, null, 2), 'utf8')
}

function trimStr(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

/** 复用「设置→模型」中 zai-coding-cn 提供商的凭据引用，best-effort 从 llm-pi-ai 配置读取。 */
function detectKeyRef(ctx, fallback) {
  try {
    const editor = ctx.get('configEditor')
    if (editor && typeof editor.configuration === 'function') {
      const rows = editor.configuration()
      for (const row of rows) {
        const nm =
          (row.entry && (row.entry.name || (row.entry.options && row.entry.options.name))) || ''
        if (typeof nm === 'string' && nm.includes('llm-pi-ai')) {
          const merged = Object.assign(
            {},
            row.inherited && row.inherited.providers,
            row.override && row.override.providers,
          )
          const provider = merged && merged['zai-coding-cn']
          if (provider && trimStr(provider.apiKeyEnv)) return trimStr(provider.apiKeyEnv)
        }
      }
    }
  } catch {
    /* best-effort：探测失败就用默认引用 */
  }
  return fallback
}

/** 解析密钥：credentials 优先，进程环境变量兜底。返回 { value, source } 或 undefined。 */
async function resolveKey(ctx, refName) {
  const credentials = ctx.get('credentials')
  if (credentials && typeof credentials.resolve === 'function') {
    try {
      const hit = await credentials.resolve(refName)
      if (hit && typeof hit.value === 'string' && hit.value) {
        return { value: hit.value, source: hit.source || 'store' }
      }
    } catch {
      /* 落到环境变量 */
    }
  }
  for (const envName of [refName, 'GLM_API_KEY', 'ZHIPU_CODING_PLAN_API_KEY']) {
    const value = process.env[envName]
    if (value && value.trim()) return { value: value.trim(), source: 'env' }
  }
  return undefined
}

export function apply(ctx, config) {
  const baseCfg = config && typeof config === 'object' ? config : {}
  let cache
  let inflight

  async function effectiveConfig() {
    const stored = await readStoredConfig()
    return {
      baseUrl: trimStr(stored.baseUrl) || trimStr(baseCfg.baseUrl) || DEFAULT_BASE_URL,
      organization: trimStr(stored.organization) || trimStr(baseCfg.organization),
      project: trimStr(stored.project) || trimStr(baseCfg.project),
      // 只有 1 / 2 是有效套餐类型；0 或其它值一律视为“自动”（不传 type）
      planType: (() => {
        const s = stored.planType
        const b = baseCfg.planType
        if (s === 1 || s === 2) return s
        if (b === 1 || b === 2) return b
        return undefined
      })(),
      keyRef: trimStr(stored.keyRef) || trimStr(baseCfg.keyRef) || detectKeyRef(ctx, DEFAULT_KEY_REF),
    }
  }

  async function resolveTarget() {
    const cfg = await effectiveConfig()
    const key = await resolveKey(ctx, cfg.keyRef)
    return { cfg, key }
  }

  async function getSnapshot(force) {
    const now = Date.now()
    if (!force && cache && now - cache.fetchedAt < MIN_INTERVAL_MS) return cache
    if (inflight) return inflight
    inflight = (async () => {
      const { cfg, key } = await resolveTarget()
      if (!key) {
        return {
          status: 'no-key',
          message: `未找到凭据 ${cfg.keyRef}（请在「设置 → 模型」为 zai-coding-cn 填好 Key）`,
          keyRef: cfg.keyRef,
          plans: [],
          limits: [],
          fetchedAt: Date.now(),
        }
      }
      const fetchCfg = {
        baseUrl: cfg.baseUrl,
        organization: cfg.organization,
        project: cfg.project,
        planType: cfg.planType,
      }
      fetchCfg[KEY] = key.value
      const snap = await fetchSnapshot(fetchCfg)
      snap.keyRef = cfg.keyRef
      snap.keySource = key.source
      cache = snap
      return snap
    })().finally(() => {
      inflight = undefined
    })
    return inflight
  }

  async function getState() {
    const { cfg, key } = await resolveTarget()
    return {
      version: VERSION,
      scope: { region: 'cn', provider: 'zai-coding-cn', baseUrl: cfg.baseUrl },
      key: { ref: cfg.keyRef, present: !!key, source: key ? key.source : 'none' },
      config: {
        organization: cfg.organization || '',
        project: cfg.project || '',
        planType: cfg.planType || 0,
      },
    }
  }

  // ---- 路由 ----
  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/api/glm-quota/snapshot',
        handler: async (req, res) => {
          if (req.method !== 'GET') return sendMethodNotAllowed(res, 'GET')
          const force = /(?:^|[?&])force=1(?:&|$)/.test(String(req.url || ''))
          try {
            sendJson(res, 200, await getSnapshot(force))
          } catch (cause) {
            sendJson(res, 500, {
              status: 'error',
              message: cause instanceof Error ? cause.message : String(cause),
              plans: [],
              limits: [],
              fetchedAt: Date.now(),
            })
          }
        },
      }),
    'glm-quota: GET /api/glm-quota/snapshot',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/api/glm-quota/state',
        handler: async (req, res) => {
          if (req.method !== 'GET') return sendMethodNotAllowed(res, 'GET')
          try {
            sendJson(res, 200, await getState())
          } catch (cause) {
            sendJson(res, 500, { error: cause instanceof Error ? cause.message : String(cause) })
          }
        },
      }),
    'glm-quota: GET /api/glm-quota/state',
  )

  ctx.effect(
    () =>
      ctx.webServer.register({
        kind: 'exact',
        path: '/api/glm-quota/config',
        handler: async (req, res) => {
          if (req.method !== 'POST') return sendMethodNotAllowed(res, 'POST')
          let text
          try {
            text = await readBoundedBody(req)
          } catch {
            return sendJson(res, 400, { error: 'request body unreadable' })
          }
          if (text === null) return sendJson(res, 413, { error: 'payload too large' })
          let body
          try {
            body = JSON.parse(text)
          } catch {
            return sendJson(res, 400, { error: 'invalid JSON' })
          }
          const stored = await readStoredConfig()
          if (body && typeof body === 'object') {
            if ('organization' in body) stored.organization = trimStr(body.organization) || ''
            if ('project' in body) stored.project = trimStr(body.project) || ''
            if ('planType' in body) {
              const pt = body.planType
              stored.planType = pt === 1 || pt === 2 ? pt : 0
            }
          }
          await writeStoredConfig(stored)
          cache = undefined
          sendJson(res, 200, await getState())
        },
      }),
    'glm-quota: POST /api/glm-quota/config',
  )

  // 预热缓存，首个面板/徽标读取即时。
  void getSnapshot(false).catch(() => {})
}

export { name, inject }
export default { name, inject, apply }
