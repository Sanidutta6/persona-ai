export type Persona = {
    id: string
    user_id: string | null
    name: string
    description: string
    system_prompt: string
    is_default: boolean
    created_at: string
    updated_at: string
}

export type Thread = {
    id: string
    user_id: string
    persona_id: string
    title: string
    created_at: string
    updated_at: string
}

export type Message = {
    id: string
    thread_id: string
    user_id: string
    role: 'user' | 'assistant'
    content: string
    created_at: string
}