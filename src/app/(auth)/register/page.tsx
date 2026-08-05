'use client'

import { useActionState } from 'react'
import Link from 'next/link'

import { signup } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(signup, undefined)

  return (
    <div className="flex w-full max-w-100 flex-col gap-5 rounded-panel border border-border bg-card p-7 shadow-[0_1px_2px_rgb(15_23_42_/_0.04),0_20px_40px_-32px_rgb(15_23_42_/_0.3)]">
      <div className="flex flex-col gap-1.25">
        <span className="inline-flex h-5.5 w-fit items-center rounded-full bg-destructive-muted px-2.25 text-[11px] font-semibold text-destructive">
          FREE — NO CARD
        </span>
        <h1 className="mt-2 text-[22px] font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-[13.5px] text-muted-foreground">
          Three drafts a day, written in your brand&apos;s voice.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-5">
        <div className="flex flex-col gap-3.5">
          {state?.message && (
            <p className="rounded-lg border border-destructive-border bg-destructive-muted px-3 py-2 text-sm text-destructive">
              {state.message}
            </p>
          )}

          <div className="flex flex-col gap-1.75">
            <Label htmlFor="name" className="text-[13px]">
              Name
            </Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="John"
              className="h-10.5"
              required
            />
            {state?.errors?.name && (
              <p className="text-xs text-destructive">{state.errors.name[0]}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.75">
            <Label htmlFor="email" className="text-[13px]">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="h-10.5"
              required
            />
            {state?.errors?.email && (
              <p className="text-xs text-destructive">{state.errors.email[0]}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.75">
            <Label htmlFor="password" className="text-[13px]">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className="h-10.5"
              required
            />
            {state?.errors?.password ? (
              <ul className="list-disc pl-4 text-xs text-destructive">
                {state.errors.password.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                8+ characters, at least one letter and one number.
              </p>
            )}
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
