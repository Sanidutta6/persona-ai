import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/auth/logout')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authHeader = request.headers.get('Authorization')

        if (!authHeader) {
          return Response.json({ error: 'Missing Authorization header' }, { status: 401 })
        }

        // Revokes the refresh token server-side (scope=global kills every
        // active session for this user, not just the current tab). This is
        // a plain call to Supabase's Auth REST endpoint — the same one the
        // JS SDK's signOut() makes internally, just invoked directly here
        // since we're not holding a full SDK session object on the server.
        const res = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/auth/v1/logout`,
          {
            method: 'POST',
            headers: {
              apikey: import.meta.env.VITE_SUPABASE_KEY!,
              Authorization: authHeader,
            },
          },
        )

        if (!res.ok && res.status !== 404) {
          const text = await res.text().catch(() => '')
          return Response.json({ error: `Failed to revoke session: ${text}` }, { status: 500 })
        }

        return new Response(null, { status: 204 })
      },
    },
  },
})