'use client'

import { useActionState } from 'react'
import Link from 'next/link'

import { login } from '@/app/actions/auth'
import { BrandMark } from '@/components/brand-mark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, undefined)

  return (
    <div className="flex w-full max-w-100 flex-col gap-5 rounded-panel border border-border bg-card p-7 shadow-[0_1px_2px_rgb(15_23_42_/_0.04),0_20px_40px_-32px_rgb(15_23_42_/_0.3)]">
      <div className="flex flex-col gap-3.5">
        <BrandMark size="md" />
        <div className="flex flex-col gap-1.25">
          <h1 className="text-[22px] font-semibold tracking-tight">Welcome back</h1>
          <p className="text-[13.5px] text-muted-foreground">
            Sign in to pick up today&apos;s drafts.
          </p>
        </div>
      </div>

      <form action={formAction} className="flex flex-col gap-5">
        <div className="flex flex-col gap-3.5">
          {state?.message && (
            <p className="rounded-lg border border-destructive-border bg-destructive-muted px-3 py-2 text-sm text-destructive">
              {state.message}
            </p>
          )}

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
              autoComplete="current-password"
              placeholder="••••••••"
              className="h-10.5"
              required
            />
            {state?.errors?.password && (
              <p className="text-xs text-destructive">{state.errors.password[0]}</p>
            )}
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-center text-[13px] text-muted-foreground">
        New here?{' '}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
