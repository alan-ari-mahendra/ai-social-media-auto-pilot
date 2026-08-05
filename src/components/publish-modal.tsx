"use client"

import * as React from "react"
import Image from "next/image"
import {
  CalendarIcon,
  CheckIcon,
  LoaderCircleIcon,
  SendIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/toast"
import { PLATFORM_META, PlatformIcon } from "@/components/platform-icon"
import { publishDraft, type PublishLogEntry } from "@/app/actions/publish"
import { SOCIAL_PLATFORMS, type SocialPlatform } from "@/lib/schema"
import { cn } from "@/lib/utils"

export type PublishTarget = {
  id: number
  label: string
  caption: string | null
  imageUrl: string | null
}

const logTone: Record<PublishLogEntry["state"], string> = {
  queued: "bg-muted text-muted-foreground",
  done: "bg-success-muted text-success-foreground",
  failed: "bg-destructive-muted text-destructive",
}

const logDot: Record<PublishLogEntry["state"], string> = {
  queued: "bg-[#cbd5e1]",
  done: "bg-success",
  failed: "bg-destructive",
}

export function PublishModal({
  userId,
  target,
  connected,
  onClose,
  onPublished,
}: {
  userId: number
  target: PublishTarget | null
  connected: SocialPlatform[]
  onClose: () => void
  onPublished?: () => void
}) {
  return (
    <Dialog open={target !== null} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        showCloseButton
        className="gap-0 p-0 sm:max-w-[520px]"
        aria-describedby={undefined}
      >
        {target && (
          // Keyed by draft so opening a different one starts from a clean form.
          <PublishModalBody
            key={target.id}
            userId={userId}
            target={target}
            connected={connected}
            onClose={onClose}
            onPublished={onPublished}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function PublishModalBody({
  userId,
  target,
  connected,
  onClose,
  onPublished,
}: {
  userId: number
  target: PublishTarget
  connected: SocialPlatform[]
  onClose: () => void
  onPublished?: () => void
}) {
  const toast = useToast()
  const [selected, setSelected] = React.useState<SocialPlatform[]>(connected)
  const [scheduleOpen, setScheduleOpen] = React.useState(false)
  const [date, setDate] = React.useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [time, setTime] = React.useState("09:30")
  const [state, setState] = React.useState<"idle" | "working" | "done">("idle")
  const [logs, setLogs] = React.useState<PublishLogEntry[]>([])

  function toggle(platform: SocialPlatform) {
    setSelected((current) =>
      current.includes(platform)
        ? current.filter((p) => p !== platform)
        : [...current, platform]
    )
  }

  async function handlePublish() {
    if (state !== "idle") return

    if (selected.length === 0) {
      toast("Pick at least one platform", "error")
      return
    }

    let scheduledAt: string | undefined
    if (scheduleOpen) {
      if (!date || !time) {
        toast("Pick a date and time", "error")
        return
      }
      const when = new Date(`${date}T${time}`)
      if (Number.isNaN(when.getTime())) {
        toast("Invalid schedule date", "error")
        return
      }
      scheduledAt = when.toISOString()
    }

    setState("working")
    setLogs(
      selected.map((platform) => ({
        platform,
        state: "queued",
        message: scheduledAt ? "scheduling…" : "waiting for n8n",
      }))
    )

    const result = await publishDraft(userId, target.id, selected, scheduledAt)

    setLogs(result.logs)
    toast(result.message, result.ok ? "success" : "error")

    if (result.ok) {
      setState("done")
      onPublished?.()
      setTimeout(onClose, 1200)
    } else {
      setState("idle")
    }
  }

  const publishLabel =
    state === "working"
      ? scheduleOpen
        ? "Scheduling…"
        : "Publishing…"
      : state === "done"
        ? scheduleOpen
          ? "Scheduled"
          : "Published"
        : scheduleOpen
          ? "Schedule Post"
          : "Publish Now"

  return (
    <>
      <div className="flex items-start gap-3.5 border-b border-border-subtle p-5 pr-12">
          <div className="relative size-15 shrink-0 overflow-hidden rounded-xl bg-muted">
            {target?.imageUrl && (
              <Image
                src={target.imageUrl}
                alt=""
                fill
                sizes="60px"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <DialogTitle className="inline-flex h-5.25 items-center rounded-full bg-accent px-2.25 text-[11px] font-semibold text-accent-foreground">
                {target?.label}
              </DialogTitle>
              <span className="text-xs text-muted-foreground">
                {scheduleOpen ? "ready to schedule" : "ready to publish"}
              </span>
            </div>
            <DialogDescription className="line-clamp-2 text-[13px] leading-normal text-[#334155]">
              {target?.caption ?? "No caption"}
            </DialogDescription>
          </div>
        </div>

        <div className="flex flex-col gap-4.5 p-5">
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] font-semibold">Publish to</span>
            <div className="flex flex-wrap gap-2.5">
              {SOCIAL_PLATFORMS.map((platform) => {
                const isConnected = connected.includes(platform)
                const on = selected.includes(platform)

                return (
                  <button
                    key={platform}
                    type="button"
                    disabled={!isConnected || state !== "idle"}
                    onClick={() => toggle(platform)}
                    title={
                      isConnected
                        ? PLATFORM_META[platform].name
                        : `${PLATFORM_META[platform].name} is not connected`
                    }
                    className={cn(
                      "inline-flex h-10.5 items-center gap-2.25 rounded-[11px] border-[1.5px] px-3.5 text-[13.5px] transition-colors",
                      on
                        ? "border-primary bg-accent font-semibold"
                        : "border-border bg-card font-medium",
                      !isConnected && "cursor-not-allowed opacity-45"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-5.5 shrink-0 items-center justify-center rounded-[7px]",
                        PLATFORM_META[platform].badgeClass
                      )}
                    >
                      <PlatformIcon platform={platform} className="size-3" />
                    </span>
                    {PLATFORM_META[platform].name}
                    {on && (
                      <CheckIcon className="size-3.5 text-primary" strokeWidth={2.4} />
                    )}
                  </button>
                )
              })}
            </div>
            {connected.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No accounts connected yet — link one on the Social Accounts page.
              </p>
            )}
          </div>

          {scheduleOpen && (
            <div className="flex gap-2.5 rounded-xl border border-border bg-background p-3.5">
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="publish-date" className="text-xs text-muted-foreground">
                  Date
                </Label>
                <Input
                  id="publish-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-9.5 text-[13px]"
                />
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor="publish-time" className="text-xs text-muted-foreground">
                  Time
                </Label>
                <Input
                  id="publish-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-9.5 text-[13px]"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2.5">
            <Button
              size="lg"
              onClick={handlePublish}
              disabled={state !== "idle"}
              className={cn("flex-1", state === "done" && "bg-success shadow-none")}
            >
              {state === "working" ? (
                <LoaderCircleIcon className="animate-spin" />
              ) : state === "done" ? (
                <CheckIcon />
              ) : (
                <SendIcon />
              )}
              {publishLabel}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setScheduleOpen((v) => !v)}
              disabled={state !== "idle"}
              aria-pressed={scheduleOpen}
            >
              <CalendarIcon />
              Schedule
            </Button>
          </div>

          {logs.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center gap-1.75">
                <span className="font-mono text-[10.5px] font-medium tracking-[0.06em] text-muted-foreground">
                  EXECUTION LOG
                </span>
                <span className="h-px flex-1 bg-border-subtle" />
              </div>
              {logs.map((log) => (
                <div
                  key={log.platform}
                  className="flex items-center gap-2.5 rounded-[9px] bg-background px-2.5 py-2"
                >
                  <span
                    className={cn(
                      "size-1.75 shrink-0 rounded-full",
                      logDot[log.state],
                      log.state === "queued" &&
                        "animate-[pulse-dot_1s_ease-in-out_infinite]"
                    )}
                  />
                  <span className="flex-1 font-mono text-[11.5px] text-[#475569]">
                    {PLATFORM_META[log.platform].name}: {log.message}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-5 items-center rounded-full px-2 text-[10.5px] font-semibold capitalize",
                      logTone[log.state]
                    )}
                  >
                    {log.state}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      <div className="flex justify-end gap-2.5 rounded-b-panel border-t border-border-subtle bg-background px-5 py-3.5">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </>
  )
}
