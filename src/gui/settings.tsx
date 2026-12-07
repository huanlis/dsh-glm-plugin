import { createSignal, onMount, Show, For } from "solid-js"
import { usePlugin } from "@opencode/plugin/gui"
import { GlmQuota } from "./contract"
import type { definition } from "./definition"
import type { PlanQuota } from "./bigmodel"
import { planTitle } from "./view"
import pkg from "../../package.json"

type SettingsState = {
  gui: { organization: string; project: string; planType: number }
  file: { organization?: string; project?: string; planType?: number; plans: unknown[] }
  effective: { organization?: string; project?: string; planType?: number; plansManaged: boolean }
  key: { present: boolean; source: "options" | "env" | "auth" | "none"; provider?: string }
}

type PlanTypeChoice = "auto" | "1" | "2"

type VerifyRow = { title: string; level?: string; ok: boolean; message?: string }

const errorText = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause))

/** 设置 → GLM 额度：套餐上下文的图形化配置，保存即生效。 */
export function SettingsScreen() {
  const ctx = usePlugin<typeof definition>()
  const main = ctx.main(GlmQuota)

  const [state, setState] = createSignal<SettingsState>()
  const [org, setOrg] = createSignal("")
  const [project, setProject] = createSignal("")
  const [planType, setPlanType] = createSignal<PlanTypeChoice>("auto")
  const [saving, setSaving] = createSignal(false)
  const [verifying, setVerifying] = createSignal(false)
  const [status, setStatus] = createSignal<{ ok: boolean; text: string }>()
  const [plans, setPlans] = createSignal<VerifyRow[]>([])
  const [verified, setVerified] = createSignal(false)

  onMount(() => {
    void (async () => {
      const s = (await main.settings()) as unknown as SettingsState
      setState(s)
      setOrg(s.gui.organization ?? "")
      setProject(s.gui.project ?? "")
      setPlanType(s.gui.planType === 1 ? "1" : s.gui.planType === 2 ? "2" : "auto")
    })().catch((cause) => {
      const detail = cause instanceof Error ? `${cause.name}: ${cause.message}` : JSON.stringify(cause) ?? String(cause)
      setStatus({ ok: false, text: `${ctx.t("settings.load.error")}: ${detail || "(无信息)"}` })
    })
  })

  const plansManaged = () => state()?.effective.plansManaged ?? false

  const keyLine = () => {
    const k = state()?.key
    if (!k) return "…"
    if (!k.present) return ctx.t("settings.key.none")
    const source =
      k.source === "options"
        ? ctx.t("settings.key.source.options")
        : k.source === "env"
          ? ctx.t("settings.key.source.env")
          : ctx.t("settings.key.source.auth")
    const provider = k.source === "auth" && k.provider ? ` (${k.provider})` : ""
    return `${ctx.t("settings.key.ready")} · ${source}${provider}`
  }

  const planTypeText = (v: number | undefined) =>
    v === 1 ? ctx.t("settings.state.planType.personal") : v === 2 ? ctx.t("settings.state.planType.team") : ctx.t("settings.state.planType.auto")

  const short = (v: string | undefined) => (v && v.length > 18 ? `${v.slice(0, 14)}…` : v || "—")

  const effectiveLine = () => {
    const e = state()?.effective
    if (!e) return "…"
    return `${short(e.organization)} · ${short(e.project)} · ${planTypeText(e.planType)}`
  }

  const sourceLine = () => {
    const s = state()
    if (!s) return ""
    if (s.effective.plansManaged) return ctx.t("settings.source.plans")
    if (s.gui.organization || s.gui.project || s.gui.planType) return ctx.t("settings.source.gui")
    return ctx.t("settings.source.file")
  }

  async function persist(): Promise<boolean> {
    setSaving(true)
    try {
      const s = (await main.save({
        organization: org(),
        project: project(),
        planType: planType() === "auto" ? 0 : Number(planType()),
      })) as unknown as SettingsState
      setState(s)
      setOrg(s.gui.organization ?? "")
      setProject(s.gui.project ?? "")
      setPlanType(s.gui.planType === 1 ? "1" : s.gui.planType === 2 ? "2" : "auto")
      setStatus({ ok: true, text: ctx.t("settings.saved") })
      return true
    } catch (cause) {
      setStatus({ ok: false, text: `${ctx.t("settings.save.error")}: ${errorText(cause)}` })
      return false
    } finally {
      setSaving(false)
    }
  }

  async function verify() {
    if (!(await persist())) return
    setVerifying(true)
    try {
      const snap = (await main.snapshot()) as { plans: PlanQuota[] }
      setPlans(
        snap.plans.map((plan) => ({
          title: planTitle(ctx.t, plan),
          level: plan.level,
          ok: plan.status === "ok",
          message: plan.message,
        })),
      )
      setVerified(true)
    } catch (cause) {
      setStatus({ ok: false, text: `${ctx.t("settings.verify.error")}: ${errorText(cause)}` })
    } finally {
      setVerifying(false)
    }
  }

  return (
    <ctx.ui.SettingsLayout title={ctx.t("settings.title")} description={ctx.t("settings.description")}>
      <ctx.ui.SettingsSection title={ctx.t("settings.state.title")}>
        <ctx.ui.SettingsRow id="quota-key" title={ctx.t("settings.state.key")} description={keyLine()}>
          <Show
            when={state()?.key.present}
            fallback={<span class="glmq-settings-badge glmq-settings-badge-bad">{ctx.t("settings.key.missing")}</span>}
          >
            <span class="glmq-settings-badge glmq-settings-badge-ok">{ctx.t("settings.key.ok")}</span>
          </Show>
        </ctx.ui.SettingsRow>
        <ctx.ui.SettingsRow id="quota-effective" title={ctx.t("settings.state.effective")} description={effectiveLine()}>
          <span class="glmq-settings-badge">{sourceLine()}</span>
        </ctx.ui.SettingsRow>        <ctx.ui.SettingsRow id="quota-version" title={ctx.t("settings.state.version")} description={pkg.version}>
          <span />
        </ctx.ui.SettingsRow>
      </ctx.ui.SettingsSection>

      <ctx.ui.SettingsSection
        title={ctx.t("settings.context.title")}
        footer={
          <>
            <Show when={status()}>
              <div class="glmq-settings-status" classList={{ "glmq-settings-status-bad": !(status()!.ok) }}>
                {status()!.text}
              </div>
            </Show>
            <div class="glmq-settings-actions">
              <ctx.ui.Button variant="contrast" busy={saving()} disabled={plansManaged()} onClick={() => void verify()}>
                {ctx.t("settings.verify")}
              </ctx.ui.Button>
              <ctx.ui.Button busy={saving()} disabled={plansManaged()} onClick={() => void persist()}>
                {ctx.t("settings.save")}
              </ctx.ui.Button>
            </div>
            <Show when={plansManaged()}>
              <div class="glmq-settings-status">{ctx.t("settings.source.plans")}</div>
            </Show>
            <div class="glmq-settings-hint">{ctx.t("settings.org.hint")}</div>
          </>
        }
      >
        <ctx.ui.SettingsRow id="quota-org" title={ctx.t("settings.org")} description={ctx.t("settings.org.hint")}>
          <ctx.ui.TextInput
            value={org()}
            onInput={setOrg}
            placeholder={state()?.effective.organization || "org-…"}
            label={ctx.t("settings.org")}
            disabled={plansManaged()}
          />
        </ctx.ui.SettingsRow>
        <ctx.ui.SettingsRow id="quota-project" title={ctx.t("settings.project")} description={ctx.t("settings.project.hint")}>
          <ctx.ui.TextInput
            value={project()}
            onInput={setProject}
            placeholder={state()?.effective.project || "proj_…"}
            label={ctx.t("settings.project")}
            disabled={plansManaged()}
          />
        </ctx.ui.SettingsRow>
        <ctx.ui.SettingsRow id="quota-plantype" title={ctx.t("settings.planType")} description={ctx.t("settings.planType.hint")}>
          <ctx.ui.Select
            options={[
              { value: "auto", label: ctx.t("settings.planType.auto") },
              { value: "1", label: ctx.t("settings.planType.personal") },
              { value: "2", label: ctx.t("settings.planType.team") },
            ]}
            value={planType()}
            onChange={setPlanType}
            label={ctx.t("settings.planType")}
          />
        </ctx.ui.SettingsRow>
      </ctx.ui.SettingsSection>

      <ctx.ui.SettingsSection title={ctx.t("settings.verify.title")} footer={<div class="glmq-settings-hint">{ctx.t("settings.verify.hint")}</div>}>
        <Show when={verified()} fallback={<div class="glmq-none">{ctx.t("settings.verify.none")}</div>}>
          <For each={plans()}>
            {(row) => (
              <div class="glmq-settings-verify">
                <span class="glmq-settings-verify-mark" classList={{ "glmq-settings-verify-bad": !row.ok }}>
                  {row.ok ? "✓" : "✗"}
                </span>
                <span class="glmq-settings-verify-name">
                  {row.title}
                  <Show when={row.level}>
                    <span class="glmq-level">{row.level}</span>
                  </Show>
                </span>
                <Show when={row.message}>
                  <span class="glmq-settings-verify-msg">{row.message}</span>
                </Show>
              </div>
            )}
          </For>
        </Show>
      </ctx.ui.SettingsSection>
    </ctx.ui.SettingsLayout>
  )
}
