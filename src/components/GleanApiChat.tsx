import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Glean } from '@gleanwork/api-client'
import {
  Author,
  type ChatMessage,
  type ChatResponse,
} from '@gleanwork/api-client/models/components'

function replyText(result: ChatResponse & { text?: string }): string {
  return result.text ?? assistantFragments(result)
}

function assistantFragments(result: ChatResponse): string {
  let out = ''
  for (const msg of result.messages ?? []) {
    if (msg.author !== Author.GleanAi) continue
    for (const frag of msg.fragments ?? []) {
      if (frag.text) out += frag.text
    }
  }
  return out
}

type TranscriptRole = 'user' | 'assistant'

type TranscriptLine = {
  id: string
  role: TranscriptRole
  content: string
  error?: boolean
}

function buildChatRequestMessages(lines: TranscriptLine[]): ChatMessage[] {
  const chronological: ChatMessage[] = []
  for (const line of lines) {
    chronological.push({
      author: line.role === 'user' ? Author.User : Author.GleanAi,
      fragments: [{ text: line.content }],
    })
  }
  return chronological.slice().reverse()
}

type ChatComponentProps = {
  apiToken: string
  serverURL: string
}

export function ChatComponent({ apiToken, serverURL }: ChatComponentProps) {
  const [lines, setLines] = useState<TranscriptLine[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [chatId, setChatId] = useState<string | undefined>()
  const scrollRef = useRef<HTMLDivElement>(null)

  const client = new Glean({ apiToken, serverURL })

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines, pending])

  const send = async () => {
    const text = draft.trim()
    if (!text || pending) return

    const userLine: TranscriptLine = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    }
    setDraft('')
    setLines((prev) => [...prev, userLine])
    setPending(true)

    const nextLines = [...lines, userLine]

    try {
      const result = await client.client.chat.create({
        messages: buildChatRequestMessages(nextLines),
        ...(chatId ? { chatId } : {}),
      })
      if (result.chatId) setChatId(result.chatId)
      const reply = replyText(result) || ''
      setLines((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
        },
      ])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Request failed'
      setLines((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: msg,
          error: true,
        },
      ])
    } finally {
      setPending(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send()
  }

  return (
    <div className="flex h-[min(520px,70vh)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="shrink-0 border-b border-slate-200 bg-slate-50/80 px-4 py-2">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          Chat
        </p>
        <p className="text-sm font-semibold text-slate-900">Glean Assistant</p>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-4"
      >
        {lines.length === 0 && !pending && (
          <p className="text-center text-sm text-slate-500">
            Ask anything to start the conversation.
          </p>
        )}
        {lines.map((line) => (
          <div
            key={line.id}
            className={`flex ${line.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[min(100%,28rem)] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap shadow-sm ${
                line.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : line.error
                    ? 'border border-red-200 bg-red-50 text-red-900'
                    : 'border border-slate-200 bg-white text-slate-800'
              }`}
            >
              {line.content}
            </div>
          </div>
        ))}
        {pending && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-sm">
              …
            </div>
          </div>
        )}
      </div>

      <form
        className="shrink-0 border-t border-slate-200 bg-white p-3"
        onSubmit={handleSubmit}
      >
        <div className="flex gap-2">
          <textarea
            className="min-h-[44px] min-w-0 flex-1 resize-y rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message Glean…"
            disabled={pending}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void send()
              }
            }}
          />
          <button
            type="submit"
            className="self-end rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            disabled={pending || !draft.trim()}
          >
            Send
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Enter to send · Shift+Enter for a new line
        </p>
      </form>
    </div>
  )
}

function resolveServerURL(): string {
  if (import.meta.env.VITE_GLEAN_USE_PROXY === '1') {
    return `${window.location.origin}/glean-api`
  }
  return import.meta.env.VITE_GLEAN_SERVER_URL?.replace(/\/+$/, '') ?? ''
}

export function GleanApiChat() {
  const apiToken = import.meta.env.VITE_GLEAN_API_TOKEN ?? ''
  const serverURL = resolveServerURL()
  const ok = Boolean(apiToken && serverURL)

  if (!ok) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        Set{' '}
        <code className="rounded bg-amber-100/80 px-1 text-xs">
          VITE_GLEAN_API_TOKEN
        </code>{' '}
        and{' '}
        <code className="rounded bg-amber-100/80 px-1 text-xs">
          VITE_GLEAN_SERVER_URL
        </code>
        in <code className="text-xs">.env</code>. If the browser blocks direct
        requests (CORS), set{' '}
        <code className="text-xs">VITE_GLEAN_USE_PROXY=1</code> so traffic goes
        through the Vite dev proxy.
      </p>
    )
  }

  return <ChatComponent apiToken={apiToken} serverURL={serverURL} />
}
