import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/_private')({
  beforeLoad: async ({ location }) => {
    try {
      // Hits GET /api/auth/me, which validates the token server-side
      // against Supabase's Auth server — not just checking that a session
      // object happens to exist in local storage.
      const { user } = await api.auth.me()
      return { user }
    } catch {
      throw redirect({
        to: '/login',
        search: {
          // Redirect back to the original destination after login.
          redirect: location.href,
        },
      })
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <Outlet />
    </div>
  )
}