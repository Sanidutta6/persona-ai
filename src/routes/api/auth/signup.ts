import { createFileRoute } from '@tanstack/react-router'
import { createClient } from '@supabase/supabase-js'

export const Route = createFileRoute('/api/auth/signup')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const body = await request.json().catch(() => ({}))
                const { email, password, full_name, email_redirect_to } = body as {
                    email?: string
                    password?: string
                    full_name?: string
                    email_redirect_to?: string
                }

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

                const { data, error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: {
                        data: { full_name },
                        ...(email_redirect_to ? { emailRedirectTo: email_redirect_to } : {}),
                    },
                })

                if (error) {
                    return Response.json({ error: error.message }, { status: 400 })
                }

                // `session` is null here if your Supabase project requires email
                // confirmation — the client needs to handle that case (show a
                // "check your inbox" state) rather than assuming a session exists.
                return Response.json({ user: data.user, session: data.session }, { status: 201 })
            },
        },
    },
})