import { Schema } from "effect"
import type { Plugin } from "@opencode/plugin/gui"
import { GlmQuota } from "./contract"
import { fetchSnapshot, keyInfo, readOptions, withGuiOverrides, type Snapshot } from "./bigmodel"

const MIN_INTERVAL_MS = 90_000

export const main: Plugin.MainSetup = (ctx) => {
  let cache: Snapshot | undefined
  let inflight: Promise<Snapshot> | undefined

  /** GUI overrides, persisted by the host and read synchronously here. */
  const guiStore = ctx.storage.store("settings", { schema: Schema.Unknown, initial: {} })
  const gui = () => (guiStore.value ?? {}) as { organization?: string; project?: string; planType?: number }

  /** The options the next fetch runs with: file options + GUI overrides, field by field. */
  const effectiveOptions = () => withGuiOverrides(ctx.options, gui())

  const load = (force: boolean): Promise<Snapshot> => {
    const age = cache ? Date.now() - cache.fetchedAt : Number.POSITIVE_INFINITY
    if (!force && cache && age < MIN_INTERVAL_MS) return Promise.resolve(cache)
    if (inflight) return inflight
    inflight = fetchSnapshot(effectiveOptions())
      .then((next) => {
        cache = next
        return next
      })
      .finally(() => {
        inflight = undefined
      })
    return inflight
  }

  /** The settings page's state: GUI values, file options, what took effect, key source. */
  const settingsState = () => {
    const file = readOptions(ctx.options)
    const guiValue = gui()
    return {
      gui: guiValue,
      file: { organization: file.organization, project: file.project, planType: file.planType, plans: file.plans ?? [] },
      effective: {
        organization: guiValue.organization?.trim() || file.organization,
        project: guiValue.project?.trim() || file.project,
        planType: guiValue.planType ?? file.planType,
        plansManaged: (file.plans?.length ?? 0) > 0,
      },
      key: keyInfo(effectiveOptions()),
    }
  }

  const provider = ctx.provide(GlmQuota, {
    snapshot: () => load(false),
    refresh: () => load(true),
    settings: () => Promise.resolve(settingsState()),
    save: (input) => {
      const raw = (input ?? {}) as Record<string, unknown>
      const planType = raw.planType === 1 || raw.planType === 2 ? raw.planType : undefined
      guiStore.set({
        organization: typeof raw.organization === "string" && raw.organization.trim() ? raw.organization.trim() : undefined,
        project: typeof raw.project === "string" && raw.project.trim() ? raw.project.trim() : undefined,
        planType,
      })
      cache = undefined // the next snapshot fetch runs with the new settings
      return Promise.resolve(settingsState())
    },
  })

  // Warm the cache so the first panel or pill read is instant.
  void load(false).catch(() => {})

  return () => provider.dispose()
}
