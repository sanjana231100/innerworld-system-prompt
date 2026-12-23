'use client'

import { useEffect, useRef, useState, useCallback, useSyncExternalStore } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'

// Minimal typings for the Web Speech API (not in the standard DOM lib).
type SpeechRecognitionResultLike = {
  0: { transcript: string }
  isFinal: boolean
}
type SpeechRecognitionEventLike = {
  resultIndex: number
  results: { length: number; [index: number]: SpeechRecognitionResultLike }
}
type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

type VoiceInputButtonProps = {
  /** Called with the latest full transcript (base text + spoken words). */
  onTranscript: (text: string) => void
  /** The text already in the field when recording starts, so we append. */
  baseText: string
  disabled?: boolean
}

export function VoiceInputButton({
  onTranscript,
  baseText,
  disabled,
}: VoiceInputButtonProps) {
  const supported = useSyncExternalStore(
    () => () => {},
    () => getRecognitionCtor() !== null,
    () => false,
  )
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const baseTextRef = useRef(baseText)

  useEffect(() => {
    baseTextRef.current = baseText
  }, [baseText])

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort()
    }
  }, [])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) return

    const recognition = new Ctor()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    recognitionRef.current = recognition

    // Anchor to whatever was already typed so we append rather than replace.
    const prefix = baseTextRef.current ? baseTextRef.current.trimEnd() + ' ' : ''
    let finalChunk = ''

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript
        if (result.isFinal) finalChunk += transcript
        else interim += transcript
      }
      onTranscript((prefix + finalChunk + interim).trimStart())
    }

    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)

    recognition.start()
    setListening(true)
  }, [onTranscript])

  if (!supported) return null

  return (
    <button
      type="button"
      onClick={() => (listening ? stop() : start())}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={listening ? 'Stop talking' : 'Talk instead of typing'}
      className={cn(
        'flex size-12 shrink-0 items-center justify-center rounded-2xl border transition-colors disabled:opacity-50',
        listening
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-background text-muted-foreground hover:text-foreground',
      )}
    >
      {listening ? (
        <span className="relative flex items-center justify-center">
          <Mic className="size-5" />
          <span className="absolute -inset-2 animate-ping rounded-full bg-primary-foreground/30" />
        </span>
      ) : (
        <MicOff className="size-5" />
      )}
    </button>
  )
}
