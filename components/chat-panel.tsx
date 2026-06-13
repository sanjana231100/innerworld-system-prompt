'use client'

import { useEffect, useRef, useState } from 'react'
import type { UIMessage } from 'ai'
import { Sparkles, Send, Volume2, Loader2, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getMessageText } from '@/lib/messages'
import { VoiceInputButton } from '@/components/voice-input-button'
import { cn } from '@/lib/utils'

type ChatPanelProps = {
  messages: UIMessage[]
  input: string
  onInputChange: (value: string) => void
  onSend: () => void
  busy: boolean
}

export function ChatPanel({
  messages,
  input,
  onInputChange,
  onSend,
  busy,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [voiceState, setVoiceState] = useState<{
    id: string | null
    status: 'idle' | 'loading' | 'playing'
  }>({ id: null, status: 'idle' })

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages])

  // Clean up any playing audio when the component unmounts.
  useEffect(() => {
    return () => {
      audioRef.current?.pause()
      if (audioRef.current?.src) URL.revokeObjectURL(audioRef.current.src)
    }
  }, [])

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause()
      if (audioRef.current.src) URL.revokeObjectURL(audioRef.current.src)
      audioRef.current = null
    }
    setVoiceState({ id: null, status: 'idle' })
  }

  async function speak(id: string, text: string) {
    // Toggle off if this message is already active.
    if (voiceState.id === id && voiceState.status !== 'idle') {
      stopAudio()
      return
    }
    stopAudio()
    setVoiceState({ id, status: 'loading' })

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!res.ok) throw new Error('tts failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => stopAudio()
      audio.onerror = () => stopAudio()
      await audio.play()
      setVoiceState({ id, status: 'playing' })
    } catch {
      stopAudio()
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </span>
        <p className="font-heading font-bold">Your story friend</p>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((message) => {
          const text = getMessageText(message)
          if (!text) return null
          const isUser = message.role === 'user'
          const isActive = voiceState.id === message.id
          return (
            <div
              key={message.id}
              className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'flex max-w-[85%] flex-col gap-1.5',
                  isUser ? 'items-end' : 'items-start',
                )}
              >
                <div
                  className={cn(
                    'text-pretty rounded-3xl px-4 py-3 leading-relaxed',
                    isUser
                      ? 'rounded-br-lg bg-primary text-primary-foreground'
                      : 'rounded-bl-lg bg-secondary text-secondary-foreground',
                  )}
                >
                  {text}
                </div>
                {!isUser && (
                  <button
                    type="button"
                    onClick={() => speak(message.id, text)}
                    className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground"
                    aria-label={
                      isActive && voiceState.status === 'playing'
                        ? 'Stop reading aloud'
                        : 'Read this aloud'
                    }
                  >
                    {isActive && voiceState.status === 'loading' ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : isActive && voiceState.status === 'playing' ? (
                      <Square className="size-3.5 fill-current" />
                    ) : (
                      <Volume2 className="size-3.5" />
                    )}
                    {isActive && voiceState.status === 'playing'
                      ? 'Stop'
                      : 'Read aloud'}
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {busy && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg bg-secondary px-4 py-4">
              <Dot delay="0ms" />
              <Dot delay="150ms" />
              <Dot delay="300ms" />
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy) onSend()
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <VoiceInputButton
          baseText={input}
          onTranscript={onInputChange}
          disabled={busy}
        />
        <Input
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Talk or type about your world..."
          className="h-12 rounded-2xl border-border bg-background text-base"
          aria-label="Your message"
        />
        <Button
          type="submit"
          size="icon"
          disabled={busy || !input.trim()}
          className="size-12 shrink-0 rounded-2xl"
          aria-label="Send message"
        >
          <Send className="size-5" />
        </Button>
      </form>
    </div>
  )
}

function Dot({ delay }: { delay: string }) {
  return (
    <span
      className="size-2.5 animate-bounce rounded-full bg-primary/60"
      style={{ animationDelay: delay }}
    />
  )
}
