import { createFileRoute, Link, Outlet, useParams, useRouter } from '@tanstack/react-router'
import { LogOut, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { api } from '@/lib/api-client'
import { PersonaManagerDialog } from '@/components/persona-manager-dialog'

export const Route = createFileRoute('/_private/chat')({
    loader: async () => {
        const [personas, threads] = await Promise.all([api.personas.list(), api.threads.list()])
        return { personas, threads }
    },
    component: ChatLayout,
})

function ChatLayout() {
    const { personas, threads } = Route.useLoaderData()
    const router = useRouter()
    const navigate = Route.useNavigate()
    const params = useParams({ strict: false })
    const activeThreadId = (params as { threadId?: string }).threadId

    const personaById = new Map(personas.map((p) => [p.id, p]))

    async function refresh() {
        await router.invalidate()
    }

    async function handleLogout() {
        try {
            await api.auth.logout()
        } catch (err) {
            // Even if the server-side revoke fails (e.g. token already expired),
            // still clear the local session below so the user isn't stuck.
            console.error('Logout revoke failed:', err)
        }

        await supabase.auth.signOut()
        navigate({ to: '/login' })
    }

    return (
        <div className="flex h-screen w-full bg-[#FAFAFA] font-[Inter,ui-sans-serif,system-ui]">
            <aside className="flex w-70 shrink-0 flex-col border-r border-[#E7E6EA] bg-white">
                <div className="flex items-center gap-2 border-b border-[#E7E6EA] px-4 py-4">
                    <span className="font-mono text-[12px] tracking-[0.22em] text-[#6E5BFF]">
                        PERSONA&nbsp;AI
                    </span>
                </div>

                <div className="px-2 pt-3">
                    <Link
                        to="/chat"
                        className="flex items-center gap-2 rounded-md bg-[#6E5BFF] px-3 py-2 text-[13.5px] font-medium text-white hover:bg-[#5D4CE0]"
                    >
                        <Plus size={15} />
                        New chat
                    </Link>
                </div>

                <div className="flex-1 overflow-y-auto px-2 py-3">
                    <p className="mb-1 px-3 text-[11px] font-medium uppercase tracking-wide text-[#9C99A8]">
                        Chats
                    </p>

                    <div className="flex flex-col gap-0.5">
                        {threads.map((thread) => {
                            const persona = personaById.get(thread.persona_id)
                            const isActive = activeThreadId === thread.id

                            return (
                                <Link
                                    key={thread.id}
                                    to="/chat/$threadId"
                                    params={{ threadId: thread.id }}
                                    className={`flex flex-col rounded-md px-3 py-2 ${isActive ? 'bg-[#F3F1FF]' : 'hover:bg-[#F5F5F7]'
                                        }`}
                                >
                                    <span
                                        className={`truncate text-[13px] ${isActive ? 'font-medium text-[#6E5BFF]' : 'text-[#3A3745]'
                                            }`}
                                    >
                                        {thread.title}
                                    </span>
                                    {persona && (
                                        <span className="truncate text-[11.5px] text-[#9C99A8]">
                                            {persona.name}
                                        </span>
                                    )}
                                </Link>
                            )
                        })}

                        {threads.length === 0 && (
                            <p className="px-3 py-2 text-[12.5px] text-[#9C99A8]">
                                No chats yet — start one above.
                            </p>
                        )}
                    </div>
                </div>

                <div className="border-t border-[#E7E6EA] px-2 py-2">
                    <PersonaManagerDialog personas={personas} onChanged={refresh} />
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] text-[#6B6875] hover:bg-[#F5F5F7]"
                    >
                        <LogOut size={14} />
                        Log out
                    </button>
                </div>
            </aside>

            <main className="flex min-w-0 flex-1 flex-col">
                <Outlet />
            </main>
        </div>
    )
}