import OpenAI from 'openai'
import { createFileRoute } from '@tanstack/react-router'
import { getAuthContext } from '@/lib/api-auth'

if (!process.env.OPENAI_API_KEY) {
    throw new Error(
        'Missing OPENAI_API_KEY. Set it in your .env file (no VITE_ prefix) ' +
        'and restart the dev server. In production, set it in your ' +
        'Vercel/Netlify environment variables.',
    )
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export const Route = createFileRoute('/api/threads/$id/messages')({
    server: {
        handlers: {
            GET: async ({ request, params }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const { data, error } = await auth.supabase
                    .from('messages')
                    .select('*')
                    .eq('thread_id', params.id)
                    .order('created_at', { ascending: true })

                if (error) return Response.json({ error: error.message }, { status: 500 })
                return Response.json(data)
            },

            POST: async ({ request, params }) => {
                const auth = await getAuthContext(request)
                if (!auth.ok) return auth.response

                const body = await request.json().catch(() => ({}))
                const { content } = body as { content?: string }

                if (!content?.trim()) {
                    return Response.json({ error: 'content is required' }, { status: 400 })
                }

                try {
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

                    const { error: userMsgError } = await auth.supabase.from('messages').insert({
                        thread_id: params.id,
                        user_id: auth.user.id,
                        role: 'user',
                        content: content.trim(),
                    })

                    if (userMsgError) {
                        return Response.json({ error: userMsgError.message }, { status: 500 })
                    }

                    const { data: history, error: historyError } = await auth.supabase
                        .from('messages')
                        .select('role, content')
                        .eq('thread_id', params.id)
                        .order('created_at', { ascending: true })

                    if (historyError) {
                        return Response.json({ error: historyError.message }, { status: 500 })
                    }

                    const completion = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: [
                            { role: 'system', content: persona.system_prompt },
                            ...(history ?? []).map((m) => ({
                                role: m.role as 'user' | 'assistant',
                                content: m.content,
                            })),
                        ],
                    })

                    const reply = completion.choices[0]?.message?.content?.trim() ?? ''

                    const { data: assistantMessage, error: insertError } = await auth.supabase
                        .from('messages')
                        .insert({
                            thread_id: params.id,
                            user_id: thread.user_id,
                            role: 'assistant',
                            content: reply,
                        })
                        .select()
                        .single()

                    if (insertError || !assistantMessage) {
                        return Response.json(
                            { error: insertError?.message ?? 'Failed to save reply' },
                            { status: 500 },
                        )
                    }

                    await auth.supabase
                        .from('threads')
                        .update({ updated_at: new Date().toISOString() })
                        .eq('id', params.id)

                    return Response.json(assistantMessage, { status: 201 })
                } catch (err) {
                    console.error('[POST /api/threads/$id/messages] failed:', err)
                    return Response.json({ error: 'Failed to generate a reply' }, { status: 500 })
                }
            },
        },
    },
})