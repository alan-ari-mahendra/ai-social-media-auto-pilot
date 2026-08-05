'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CheckIcon, LoaderCircleIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toast'
import { saveBrandProfile } from '@/app/actions/drafts'
import { TONE_OPTIONS, type BrandProfile } from '@/lib/schema'

const FORM_ID = 'brand-profile-form'

export function BrandProfileForm({
  userId,
  existing,
}: {
  userId: number
  existing: BrandProfile | null
}) {
  const router = useRouter()
  const toast = useToast()
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    brandName: existing?.brandName ?? '',
    niche: existing?.niche ?? '',
    toneOfVoice: existing?.toneOfVoice ?? TONE_OPTIONS[0],
    targetAudience: existing?.targetAudience ?? '',
    visualPreference: existing?.visualPreference ?? '',
  })

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)

    try {
      await saveBrandProfile(userId, form)
      toast(existing ? 'Brand profile updated' : 'Brand profile saved')

      // First-time setup continues straight into the generator.
      if (existing) {
        router.refresh()
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      toast(
        error instanceof Error ? error.message : 'Could not save brand profile',
        'error'
      )
    } finally {
      setSaving(false)
    }
  }

  // Tone is a fixed list, but keep any legacy free-text value selectable.
  const toneOptions: string[] = TONE_OPTIONS.includes(
    form.toneOfVoice as (typeof TONE_OPTIONS)[number]
  )
    ? [...TONE_OPTIONS]
    : [form.toneOfVoice, ...TONE_OPTIONS]

  return (
    <div className="max-w-220 px-5 pt-7 pb-12 sm:px-8">
      <div className="overflow-hidden rounded-card border border-border bg-card shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-5 border-b border-border-subtle px-6 py-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold tracking-tight">
              Brand Guidelines &amp; Tone
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Every draft BufferAI writes is grounded in these rules.
            </p>
          </div>
          <Button type="submit" form={FORM_ID} disabled={saving}>
            {saving ? <LoaderCircleIcon className="animate-spin" /> : <CheckIcon />}
            {saving ? 'Saving…' : existing ? 'Save Changes' : 'Save & Continue'}
          </Button>
        </div>

        <form
          id={FORM_ID}
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 p-6"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.75">
              <Label htmlFor="brandName" className="text-[13px]">
                Brand Name
              </Label>
              <Input
                id="brandName"
                name="brandName"
                placeholder="BufferAI"
                value={form.brandName}
                onChange={(e) => update('brandName', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.75">
              <Label htmlFor="niche" className="text-[13px]">
                Niche / Industry
              </Label>
              <Input
                id="niche"
                name="niche"
                placeholder="Developer tools & automation"
                value={form.niche}
                onChange={(e) => update('niche', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.75">
            <Label htmlFor="targetAudience" className="text-[13px]">
              Target Audience
            </Label>
            <Textarea
              id="targetAudience"
              name="targetAudience"
              className="min-h-19"
              placeholder="Indie developers and small product teams who ship weekly."
              value={form.targetAudience}
              onChange={(e) => update('targetAudience', e.target.value)}
              required
            />
          </div>

          <div className="flex max-w-80 flex-col gap-1.75">
            <Label htmlFor="toneOfVoice" className="text-[13px]">
              Tone of Voice
            </Label>
            <Select
              id="toneOfVoice"
              name="toneOfVoice"
              value={form.toneOfVoice}
              onChange={(e) => update('toneOfVoice', e.target.value)}
              required
            >
              {toneOptions.map((tone) => (
                <option key={tone} value={tone}>
                  {tone}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex flex-col gap-1.75">
            <Label htmlFor="visualPreference" className="text-[13px]">
              Visual Style Prompting Rules
            </Label>
            <Textarea
              id="visualPreference"
              name="visualPreference"
              className="min-h-24"
              placeholder="Clean, high-contrast product photography. Cool neutral backgrounds with one violet accent object."
              value={form.visualPreference}
              onChange={(e) => update('visualPreference', e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Passed straight to the image model on every run.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
