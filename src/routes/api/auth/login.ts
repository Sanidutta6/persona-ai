import { createFileRoute } from '@tanstack/react-router'
import { createClient } from '@supabase/supabase-js'

export const Route = createFileRoute('/api/auth/login')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const body = await request.json().catch(() => ({}))
                const { email, password } = body as { email?: string; password?: string }

                if (!email?.trim() || !password) {
                    return Response.json(
                        { error: 'email and password are required' },
                        { status: 400 },
                    )
                }

                const supabase = createClient(
                    import.meta.env.VITE_SUPABASE_URL!,
                    import.meta.env.VITE_SUPABASE_KEY!,
                )

                const { data, error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                })

                if (error) {
                    return Response.json({ error: error.message }, { status: 401 })
                }

                return Response.json({ user: data.user, session: data.session })
            },
        },
    },
})