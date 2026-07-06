import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api-client'
import { PersonaRings } from '@/components/persona-rings'

export const Route = createFileRoute('/_public/signup')({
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
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkEmail, setCheckEmail] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setIsSubmitting(true)

    try {
      const { session } = await api.auth.signup({
        email,
        password,
        full_name: fullName,
        email_redirect_to: `${window.location.origin}/chat`,
      })

      // If email confirmation is enabled in your Supabase project, there's
      // no active session yet — show a "check your inbox" state. If
      // confirmation is disabled, a session comes back immediately.
      if (session) {
        await supabase.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        })
        navigate({ to: '/chat' })
      } else {
        setCheckEmail(true)
      }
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
            Spin up your first persona in minutes.
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#B9AEDD]">
            Create an account to start building, testing, and deploying AI
            personas for your team.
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

          {checkEmail ? (
            <CheckEmailState email={email} />
          ) : (
            <>
              <h2
                className="text-[26px] text-[#14101F]"
                style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
              >
                Create your account
              </h2>
              <p className="mt-1.5 text-[14px] text-[#6B6875]">
                Start building with Persona AI, free.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-8 flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="fullName"
                    className="text-[13px] text-[#3A3745]"
                  >
                    Full name
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Ada Lovelace"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="email"
                    className="text-[13px] text-[#3A3745]"
                  >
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
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="confirmPassword"
                    className="text-[13px] text-[#3A3745]"
                  >
                    Confirm password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                  {isSubmitting ? 'Creating account…' : 'Create account'}
                </Button>
              </form>

              <p className="mt-8 text-center text-[14px] text-[#6B6875]">
                Already have an account?{' '}
                {/* Assumption: login route lives at this path. */}
                <Link
                  to="/login"
                  className="font-medium text-[#6E5BFF] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function CheckEmailState({ email }: { email: string }) {
  return (
    <div>
      <h2
        className="text-[26px] text-[#14101F]"
        style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
      >
        Check your inbox
      </h2>
      <p className="mt-3 text-[14.5px] leading-relaxed text-[#6B6875]">
        We sent a confirmation link to{' '}
        <span className="font-medium text-[#14101F]">{email || 'your email'}</span>.
        Click the link to activate your account and finish signing up.
      </p>
      <p className="mt-6 text-[14px] text-[#6B6875]">
        Didn't get it? Check your spam folder, or{' '}
        <Link to="/signup" className="font-medium text-[#6E5BFF] hover:underline">
          try again
        </Link>
        .
      </p>
    </div>
  )
}