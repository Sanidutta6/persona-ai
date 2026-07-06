import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

export const Route = createFileRoute('/api/personas')({
    server: {
        handlers: {
            GET: async ({ request }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data, error } = await auth.supabase
                    .from('personas')
                    .select('*')
                    .order('is_default', { ascending: false })
                    .order('created_at', { ascending: true })

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data)
            },

            POST: async ({ request }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const body = await request.json().catch(() => ({}))
                const { name, system_prompt } = body as { name?: string; system_prompt?: string }

                if (!name?.trim() || !system_prompt?.trim()) {
                    return Response.json(
                        { error: 'name and system_prompt are required' },
                        { status: 400 },
                    )
                }

                const { data, error } = await auth.supabase
                    .from('personas')
                    .insert({
                        user_id: auth.user.id,
                        name: name.trim(),
                        system_prompt: system_prompt.trim(),
                        is_default: false,
                    })
                    .select()
                    .single()

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data, { status: 201 })
            },
        },
    },
})