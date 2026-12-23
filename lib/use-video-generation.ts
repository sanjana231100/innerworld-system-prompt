'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type VideoPhase = 'idle' | 'starting' | 'rendering' | 'done' | 'error'

type StartArgs = {
  prompt: string
  image?: string
  duration?: number
  resolution?: '480p' | '720p'
}

/**
 * Starts an xAI video job and polls until it's ready.
 * Video generation is async and can take a couple of minutes, so we poll
 * every few seconds and surface a friendly phase for the UI.
 */
export function useVideoGeneration() {
  const [phase, setPhase] = useState<VideoPhase>('idle')
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pollRef = useRef<(id: string, attempt: number) => void>(() => {})

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setPhase('idle')
    setVideoUrl(null)
    setError(null)
  }, [])

  const poll = useCallback((id: string, attempt: number) => {
    // Give up after ~3 minutes (36 * 5s) so we never spin forever.
    if (attempt > 36) {
      setPhase('error')
      setError('The movie is taking too long. Please try again.')
      return
    }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/video?id=${id}`)
        const data = await res.json()
        if (data.status === 'done' && data.url) {
          setVideoUrl(data.url)
          setPhase('done')
        } else if (data.status === 'failed' || data.status === 'expired') {
          setPhase('error')
          setError('The movie could not be finished. Please try again.')
        } else {
          pollRef.current(id, attempt + 1)
        }
      } catch {
        pollRef.current(id, attempt + 1)
      }
    }, 5000)
  }, [])

  useEffect(() => {
    pollRef.current = poll
  }, [poll])

  const generate = useCallback(
    async (args: StartArgs) => {
      reset()
      setPhase('starting')
      try {
        const res = await fetch('/api/video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(args),
        })
        const data = await res.json()
        if (!res.ok || !data.requestId) {
          throw new Error(data?.error || 'Could not start the movie.')
        }
        setPhase('rendering')
        pollRef.current = poll
        poll(data.requestId, 0)
      } catch (err) {
        setPhase('error')
        setError((err as Error).message)
      }
    },
    [poll, reset],
  )

  return { phase, videoUrl, error, generate, reset }
}
