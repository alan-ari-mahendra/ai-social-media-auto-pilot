import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          AI Social Media Auto Pilot
        </h1>
        <p className="max-w-md text-lg text-muted-foreground">
          Automate your social media presence with the power of AI. Schedule,
          create, and manage content effortlessly.
        </p>
        <div className="flex gap-4">
          <Link href="/register" className={cn(buttonVariants({ variant: 'default' }))}>
            Get Started
          </Link>
          <Link href="/login" className={cn(buttonVariants({ variant: 'outline' }))}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
