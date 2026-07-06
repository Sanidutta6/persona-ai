import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

export const Route = createFileRoute('/api/personas/$id')({
    server: {
        handlers: {
            PATCH: async ({ request, params }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data: existing, error: fetchError } = await auth.supabase
                    .from('personas')
                    .select('is_default')
                    .eq('id', params.id)
                    .single()

                if (fetchError || !existing) {
                    return Response.json({ error: 'Persona not found' }, { status: 404 })
                }
                if (existing.is_default) {
                    return Response.json(
                        { error: 'Default personas cannot be edited' },
                        { status: 403 },
                    )
                }

                const body = await request.json().catch(() => ({}))
                const { name, system_prompt } = body as { name?: string; system_prompt?: string }

                const { data, error } = await auth.supabase
                    .from('personas')
                    .update({
                        ...(name?.trim() ? { name: name.trim() } : {}),
                        ...(system_prompt?.trim() ? { system_prompt: system_prompt.trim() } : {}),
                    })
                    .eq('id', params.id)
                    .select()
                    .single()

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data)
            },

            DELETE: async ({ request, params }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data: existing, error: fetchError } = await auth.supabase
                    .from('personas')
                    .select('is_default')
                    .eq('id', params.id)
                    .single()

                if (fetchError || !existing) {
                    return Response.json({ error: 'Persona not found' }, { status: 404 })
                }
                if (existing.is_default) {
                    return Response.json(
                        { error: 'Default personas cannot be deleted' },
                        { status: 403 },
                    )
                }

                const { error } = await auth.supabase.from('personas').delete().eq('id', params.id)
                if (error) return Response.json({ error: error.message }, { status: 500 })
                return new Response(null, { status: 204 })
            },
        },
    },
})