'use client'

import { useEffect, useRef } from 'react'
import type { UIMessage } from 'ai'
import { Sparkles, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getMessageText } from '@/lib/messages'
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

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages])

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
          return (
            <div
              key={message.id}
              className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[85%] text-pretty rounded-3xl px-4 py-3 leading-relaxed',
                  isUser
                    ? 'rounded-br-lg bg-primary text-primary-foreground'
                    : 'rounded-bl-lg bg-secondary text-secondary-foreground',
                )}
              >
                {text}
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
        <Input
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Tell me about your world..."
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
