import { createFileRoute } from '@tanstack/react-router'
import { api } from '@/lib/api-client'

export const Route = createFileRoute('/_private/chat/')({
  loader: async () => {
    const personas = await api.personas.list()
    return { personas }
  },
  component: ChatIndex,
})

function ChatIndex() {
  const { personas } = Route.useLoaderData()
  const navigate = Route.useNavigate()

  async function startThread(personaId: string) {
    const thread = await api.threads.create(personaId)
    navigate({ to: '/chat/$threadId', params: { threadId: thread.id } })
  }

  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center gap-6 px-6">
      <div className="text-center">
        <h2
          className="text-[22px] text-[#14101F]"
          style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
        >
          Pick a persona to start chatting
        </h2>
        <p className="mt-1.5 text-[14px] text-[#6B6875]">
          Or select an existing chat from the sidebar.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {personas.map((persona) => (
          <button
            key={persona.id}
            onClick={() => startThread(persona.id)}
            className="rounded-lg border border-[#E7E6EA] bg-white px-4 py-3 text-left transition-colors hover:border-[#6E5BFF] hover:bg-[#F3F1FF]"
          >
            <div className="text-[13.5px] font-medium text-[#3A3745]">
              {persona.name}
            </div>
            <div className="mt-0.5 line-clamp-1 max-w-55 text-[12px] text-[#9C99A8]">
              {persona.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}