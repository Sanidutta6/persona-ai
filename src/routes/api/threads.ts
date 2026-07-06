import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

export const Route = createFileRoute('/api/threads')({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data, error } = await auth.supabase
                    .from('threads')
                    .select('*')
                    .order('updated_at', { ascending: false })

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data)
            },

            POST: async ({ request }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const body = await request.json().catch(() => ({}))
                const { persona_id } = body as { persona_id?: string }

                if (!persona_id) {
                    return Response.json({ error: 'persona_id is required' }, { status: 400 })
                }

                const { data, error } = await auth.supabase
                    .from('threads')
                    .insert({ user_id: auth.user.id, persona_id, title: 'New chat' })
                    .select()
                    .single()

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data, { status: 201 })
            },
        },
    },
})