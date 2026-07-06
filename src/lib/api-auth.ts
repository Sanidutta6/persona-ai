import { createClient } from '@supabase/supabase-js'

// Shared by every API route. Reads the bearer token the client attaches,
// builds a Supabase client scoped to that user (so RLS applies exactly as
// it would in the browser), and resolves the actual user via Supabase's
// Auth server (not just trusting the token's claims blindly).
export async function getAuthContext(request: Request) {
    const authHeader = request.headers.get('Authorization')

    if (!authHeader) {
        return {
            ok: false as const,
            response: Response.json({ error: 'Missing Authorization header' }, { status: 401 }),
        }
    }

    const supabase = createClient(
        import.meta.env.VITE_SUPABASE_URL!,
        import.meta.env.VITE_SUPABASE_KEY!,
        { global: { headers: { Authorization: authHeader } } },
    )

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser()

    if (error || !user) {
        return {
            ok: false as const,
            response: Response.json({ error: 'Unauthorized' }, { status: 401 }),
        }
    }

    return { ok: true as const, supabase, user }
}