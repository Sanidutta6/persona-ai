import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api-client'
import { PersonaRings } from '@/components/persona-rings'

export const Route = createFileRoute('/_public/login')({
  component: RouteComponent,
  head: () => ({
    links: [
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap',
      },
    ],
  }),
})

function RouteComponent() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const { session } = await api.auth.login({ email, password })

      if (!session) {
        throw new Error('Login succeeded but no session was returned.')
      }

      // The API route authenticated us against Supabase, but the browser's
      // Supabase client doesn't know that yet — this hands the tokens over
      // so it persists them to localStorage and handles refresh going
      // forward. Every api-client call after this reads from here.
      await supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
      })

      navigate({ to: '/chat' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full font-[Inter,ui-sans-serif,system-ui]">
      {/* Brand panel — signature "persona rings" mark. Hidden on small screens. */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-[#1B1332] px-12 py-10 lg:flex">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(120% 90% at 15% 10%, #2A1D4A 0%, #1B1332 55%, #14101F 100%)',
          }}
        />

        <span className="relative z-10 font-mono text-[13px] tracking-[0.25em] text-[#A79BD6]">
          PERSONA&nbsp;AI
        </span>

        <div className="relative z-10 flex flex-1 items-center justify-center">
          <PersonaRings />
        </div>

        <div className="relative z-10 max-w-sm">
          <h1
            className="text-[28px] leading-[1.15] text-[#F3F1EE]"
            style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
          >
            One account, every persona you run.
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#B9AEDD]">
            Sign in to manage your AI personas, workflows, and deployments in
            one place.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-1 items-center justify-center bg-[#F5F5F7] px-6 py-12">
        <div className="w-full max-w-95">
          <div className="mb-10 flex items-center gap-2 lg:hidden">
            <span className="font-mono text-[13px] tracking-[0.25em] text-[#6E5BFF]">
              PERSONA&nbsp;AI
            </span>
          </div>

          <h2
            className="text-[26px] text-[#14101F]"
            style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
          >
            Welcome back
          </h2>
          <p className="mt-1.5 text-[14px] text-[#6B6875]">
            Sign in to continue to Persona AI
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-[13px] text-[#3A3745]">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="password"
                className="text-[13px] text-[#3A3745]"
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="rounded-md bg-[#FDEDE9] px-3 py-2 text-[13px] text-[#B3261E]">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 bg-[#6E5BFF] text-white hover:bg-[#5D4CE0]"
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-8 text-center text-[14px] text-[#6B6875]">
            Don't have an account?{' '}
            {/* Assumption: sign-up route lives at this path. */}
            <Link
              to="/signup"
              className="font-medium text-[#6E5BFF] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}