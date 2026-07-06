import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

export const Route = createFileRoute('/api/auth/me')({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                return Response.json({ user: auth.user })
            },
        },
    },
})