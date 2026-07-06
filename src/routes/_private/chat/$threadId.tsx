import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api-client'
import type { Message } from '@/lib/types'

export const Route = createFileRoute('/_private/chat/$threadId')({
  loader: async ({ params }) => {
    const [{ thread, persona }, messages] = await Promise.all([
      api.threads.get(params.threadId),
      api.messages.list(params.threadId),
    ])

    return { thread, persona, messages }
  },
  component: ThreadView,
})

function ThreadView() {
  const { thread, persona, messages: initialMessages } = Route.useLoaderData()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Reset local state whenever the user switches threads.
  useEffect(() => {
    setMessages(initialMessages)
  }, [thread.id])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages, isSending])

  async function handleSend() {
    const content = input.trim()
    if (!content || isSending) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      thread_id: thread.id,
      user_id: thread.user_id,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsSending(true)

    try {
      // One call: the API route inserts the user message, calls OpenAI with
      // persona.system_prompt + full history, inserts the reply, and
      // returns it — all server-side.
      const assistantMessage = await api.messages.send(thread.id, content)
      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      console.error(err)
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          thread_id: thread.id,
          user_id: thread.user_id,
          role: 'assistant',
          content: 'Sorry, something went wrong generating a reply. Please try again.',
          created_at: new Date().toISOString(),
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[#E7E6EA] px-6 py-3.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3F1FF] text-[12px] font-medium text-[#6E5BFF]">
          {persona.name.slice(0, 1).toUpperCase()}
        </div>
        <span className="text-[14px] font-medium text-[#3A3745]">{persona.name}</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto flex max-w-170 flex-col gap-4">
          {messages.length === 0 && (
            <p className="text-center text-[13.5px] text-[#9C99A8]">
              Say hello to {persona.name} to get started.
            </p>
          )}

          {messages.filter(Boolean).map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed ${message.role === 'user'
                  ? 'bg-[#6E5BFF] text-white'
                  : 'bg-white text-[#3A3745] border border-[#E7E6EA]'
                  }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[#E7E6EA] bg-white px-4 py-2.5 text-[13.5px] text-[#9C99A8]">
                {persona.name} is typing…
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#E7E6EA] px-6 py-4">
        <div className="mx-auto flex max-w-170 items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder={`Message ${persona.name}…`}
            rows={1}
            className="max-h-40 flex-1 resize-none rounded-lg border border-[#E7E6EA] bg-white px-3 py-2.5 text-[14px] text-[#3A3745] outline-none focus:border-[#6E5BFF]"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            className="h-10.5 w-10.5 shrink-0 bg-[#6E5BFF] p-0 text-white hover:bg-[#5D4CE0]"
          >
            <Send size={16} />
          </Button>
        </div>
      </div>
    </div>
  )
}