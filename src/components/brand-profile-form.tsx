'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { saveBrandProfile } from '@/app/actions/drafts'
import type { BrandProfile } from '@/lib/schema'

type Props = {
  userId: number
  existing: BrandProfile | null
  onSaved: () => void
}

export function BrandProfileForm({ userId, existing, onSaved }: Props) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    niche: existing?.niche ?? '',
    toneOfVoice: existing?.toneOfVoice ?? '',
    targetAudience: existing?.targetAudience ?? '',
    visualPreference: existing?.visualPreference ?? '',
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await saveBrandProfile(userId, form)
      onSaved()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Brand Profile</CardTitle>
        <CardDescription>
          {existing ? 'Update your brand settings.' : 'Set up your brand to start generating content.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="niche">Niche / Industry</Label>
            <Input
              id="niche"
              placeholder="e.g. fashion, food, tech"
              value={form.niche}
              onChange={e => setForm(f => ({ ...f, niche: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tone">Tone of Voice</Label>
            <Input
              id="tone"
              placeholder="e.g. casual, professional, playful"
              value={form.toneOfVoice}
              onChange={e => setForm(f => ({ ...f, toneOfVoice: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="audience">Target Audience</Label>
            <Input
              id="audience"
              placeholder="e.g. millennials interested in sustainable fashion"
              value={form.targetAudience}
              onChange={e => setForm(f => ({ ...f, targetAudience: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="visual">Visual Preference</Label>
            <Textarea
              id="visual"
              placeholder="e.g. clean minimalist, bright colors, dark moody"
              value={form.visualPreference}
              onChange={e => setForm(f => ({ ...f, visualPreference: e.target.value }))}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : existing ? 'Update Profile' : 'Save & Continue'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
