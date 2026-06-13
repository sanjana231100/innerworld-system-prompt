'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { Sparkles, Wand2, MessagesSquare, Camera } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChatPanel } from '@/components/chat-panel'
import { WorldReveal, type RevealData } from '@/components/world-reveal'
import { CameraImagine } from '@/components/camera-imagine'
import { getMessageText, GREETING } from '@/lib/messages'
import { EMPTY_INSIGHTS } from '@/lib/types'
import { cn } from '@/lib/utils'

const initialMessages: UIMessage[] = [
  {
    id: 'greeting',
    role: 'assistant',
    parts: [{ type: 'text', text: GREETING }],
  },
]

export function ExploreExperience({
  childName,
  childId,
}: {
  childName: string
  childId?: string
}) {
  const [input, setInput] = useState('')
  const [revealing, setRevealing] = useState(false)
  const [reveal, setReveal] = useState<RevealData | null>(null)
  const [mode, setMode] = useState<'story' | 'camera'>('story')

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      prepareSendMessagesRequest: ({ messages }) => ({
        body: { messages, childId },
      }),
    }),
    messages: initialMessages,
  })

  const busy = status === 'submitted' || status === 'streaming'

  const childTurns = useMemo(
    () => messages.filter((m) => m.role === 'user').length,
    [messages],
  )
  const canReveal = childTurns >= 2 && !busy && !revealing

  function handleSend() {
    const text = input.trim()
    if (!text) return
    sendMessage({ text })
    setInput('')
  }

  async function handleReveal() {
    setRevealing(true)
    const transcript = messages
      .map((m) => ({
        role: m.role === 'user' ? ('user' as const) : ('assistant' as const),
        text: getMessageText(m),
      }))
      .filter((t) => t.text)

    try {
      const res = await fetch('/api/reveal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childName, childId, transcript }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Could not create the world.')
      setReveal({
        title: data.title,
        sceneImage: data.sceneImage,
        childSummary: data.insights?.child_summary || '',
        insights: data.insights,
      })
    } catch (err) {
      console.log('[v0] reveal failed:', (err as Error).message)
      setReveal({
        title: 'A quiet world',
        sceneImage: null,
        childSummary:
          'Something got in the way of painting your world, but your story was still heard. Try again in a moment.',
        insights: { ...EMPTY_INSIGHTS },
      })
    } finally {
      setRevealing(false)
    }
  }

  function handleNewWorld() {
    setReveal(null)
    setRevealing(false)
    setMessages(initialMessages)
    setInput('')
  }

  const showReveal = revealing || reveal

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-5">
      <header className="mb-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            InnerWorld
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-2xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setMode('story')}
              className={cn(
                'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition-colors',
                mode === 'story'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <MessagesSquare className="size-4" />
              <span className="hidden sm:inline">Tell a story</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('camera')}
              className={cn(
                'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold transition-colors',
                mode === 'camera'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Camera className="size-4" />
              <span className="hidden sm:inline">Imagine a photo</span>
            </button>
          </div>

          {mode === 'story' && !showReveal && (
            <Button
              onClick={handleReveal}
              disabled={!canReveal}
              title={
                childTurns < 2
                  ? 'Share a little more about your world first'
                  : undefined
              }
              className="rounded-2xl font-bold"
            >
              <Wand2 className="size-4" />
              <span className="hidden sm:inline">
                Bring my imagination to life
              </span>
              <span className="sm:hidden">Imagine</span>
            </Button>
          )}
        </div>
      </header>

      {mode === 'camera' ? (
        <div className="mx-auto min-h-[60vh] w-full max-w-xl flex-1 md:min-h-0">
          <CameraImagine />
        </div>
      ) : (
        <div className="grid flex-1 gap-5 md:grid-cols-2">
          <div className="min-h-[60vh] md:min-h-0">
            <ChatPanel
              messages={messages}
              input={input}
              onInputChange={setInput}
              onSend={handleSend}
              busy={busy}
            />
          </div>

          <div className="min-h-[60vh] md:min-h-0">
            {showReveal ? (
              <WorldReveal
                loading={revealing}
                data={reveal}
                onReset={handleNewWorld}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-border bg-card/50 p-8 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                  <Wand2 className="size-7" />
                </span>
                <p className="font-heading text-xl font-bold">
                  Your world will appear here
                </p>
                <p className="max-w-xs text-pretty leading-relaxed text-muted-foreground">
                  Chat with your story friend for a little while. When
                  you&apos;re ready, tap{' '}
                  <span className="font-semibold">
                    Bring my imagination to life
                  </span>{' '}
                  to see it as a picture.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
