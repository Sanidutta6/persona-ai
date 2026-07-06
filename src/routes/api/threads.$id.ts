import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

export const Route = createFileRoute('/api/threads/$id')({
    server: {
        handlers: {
            GET: async ({ request, params }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data: thread, error: threadError } = await auth.supabase
                    .from('threads')
                    .select('*')
                    .eq('id', params.id)
                    .single()

                if (threadError || !thread) {
                    return Response.json({ error: 'Thread not found' }, { status: 404 })
                }

                const { data: persona, error: personaError } = await auth.supabase
                    .from('personas')
                    .select('*')
                    .eq('id', thread.persona_id)
                    .single()

                if (personaError || !persona) {
                    return Response.json({ error: 'Persona not found' }, { status: 404 })
                }

                return Response.json({ thread, persona })
            },
        },
    },
})