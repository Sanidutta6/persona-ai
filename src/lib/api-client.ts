import { supabase } from '@/lib/supabase'
import type { Message, Persona, Thread } from '@/lib/types'
import type { Session, User } from '@supabase/supabase-js'

async function authHeaders() {
    const {
        data: { session },
    } = await supabase.auth.getSession()

    if (!session) throw new Error('Not authenticated')

    return {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers = await authHeaders()

    const res = await fetch(path, {
        ...options,
        headers: { ...headers, ...options.headers },
    })

    if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? `Request failed with status ${res.status}`)
    }

    if (res.status === 204) return undefined as T

    return res.json()
}

// For endpoints that run before a session exists (signup, login) — no
// Authorization header to attach yet.
async function requestNoAuth<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(path, {
        ...options,
        headers: { 'Content-Type': 'application/json', ...options.headers },
    })

    if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? `Request failed with status ${res.status}`)
    }

    if (res.status === 204) return undefined as T

    return res.json()
}

type AuthResponse = { user: User | null; session: Session | null }

export const api = {
    auth: {
        signup: (input: { email: string; password: string; full_name?: string; email_redirect_to?: string }) =>
            requestNoAuth<AuthResponse>('/api/auth/signup', {
                method: 'POST',
                body: JSON.stringify(input),
            }),
        login: (input: { email: string; password: string }) =>
            requestNoAuth<AuthResponse>('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify(input),
            }),
        logout: () => request<void>('/api/auth/logout', { method: 'POST' }),
        me: () => request<{ user: User }>('/api/auth/me'),
    },
    personas: {
        list: () => request<Persona[]>('/api/personas'),
        create: (input: { name: string; system_prompt: string }) =>
            request<Persona>('/api/personas', {
                method: 'POST',
                body: JSON.stringify(input),
            }),
        update: (id: string, input: { name?: string; system_prompt?: string }) =>
            request<Persona>(`/api/personas/${id}`, {
                method: 'PATCH',
                body: JSON.stringify(input),
            }),
        remove: (id: string) =>
            request<void>(`/api/personas/${id}`, { method: 'DELETE' }),
    },
    threads: {
        list: () => request<Thread[]>('/api/threads'),
        get: (id: string) => request<{ thread: Thread; persona: Persona }>(`/api/threads/${id}`),
        create: (personaId: string) =>
            request<Thread>('/api/threads', {
                method: 'POST',
                body: JSON.stringify({ persona_id: personaId }),
            }),
    },
    messages: {
        list: (threadId: string) =>
            request<Message[]>(`/api/threads/${threadId}/messages`),
        send: (threadId: string, content: string) =>
            request<Message>(`/api/threads/${threadId}/messages`, {
                method: 'POST',
                body: JSON.stringify({ content }),
            }),
    },
}