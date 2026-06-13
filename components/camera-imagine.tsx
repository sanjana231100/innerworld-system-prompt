'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  Camera,
  RefreshCw,
  Wand2,
  Loader2,
  RotateCcw,
  CameraOff,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { VoiceInputButton } from '@/components/voice-input-button'
import { useVideoGeneration } from '@/lib/use-video-generation'
import { cn } from '@/lib/utils'

const IDEAS = [
  'a spaceship landing',
  'a friendly dragon flying by',
  'glowing magic butterflies',
  'a gentle rainbow waterfall',
  'floating bubbles everywhere',
]

export function CameraImagine() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')

  const { phase, videoUrl, error, generate, reset } = useVideoGeneration()
  const rendering = phase === 'starting' || phase === 'rendering'

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setCameraOn(false)
  }, [])

  const startCamera = useCallback(async () => {
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraOn(true)
    } catch {
      setCameraError(
        'We could not open the camera. Please allow camera access and try again.',
      )
    }
  }, [])

  // Always stop the camera when leaving.
  useEffect(() => stopCamera, [stopCamera])

  function capture() {
    const video = videoRef.current
    if (!video) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    setPhoto(canvas.toDataURL('image/jpeg', 0.9))
    stopCamera()
  }

  function retake() {
    setPhoto(null)
    setPrompt('')
    reset()
    startCamera()
  }

  function startOver() {
    setPhoto(null)
    setPrompt('')
    reset()
  }

  function makeMovie() {
    if (!photo || !prompt.trim()) return
    const fullPrompt = `In this real photo, imagine ${prompt.trim()}. Blend it naturally into the scene with gentle, calm, child-friendly motion. Keep it wholesome and magical.`
    generate({ prompt: fullPrompt, image: photo, duration: 6 })
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Camera className="size-4" />
        </span>
        <p className="font-heading font-bold">Imagine into a photo</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {/* Finished movie */}
        {videoUrl ? (
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-2xl border-2 border-border">
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <video
                src={videoUrl}
                className="h-full w-full object-cover"
                controls
                autoPlay
                loop
                playsInline
              />
            </div>
            <Button
              onClick={startOver}
              variant="secondary"
              className="w-full rounded-2xl font-bold"
            >
              <RotateCcw className="size-4" />
              Imagine something new
            </Button>
          </div>
        ) : photo ? (
          /* Captured photo + prompt */
          <div className="flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-2xl border-2 border-border">
              <Image
                src={photo || '/placeholder.svg'}
                alt="The photo you took"
                width={1024}
                height={1024}
                className="h-full w-full object-cover"
                unoptimized
              />
              {rendering && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/80 p-6 text-center">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="font-heading font-bold">
                    Making your movie…
                  </p>
                  <p className="text-sm text-muted-foreground">
                    This can take a minute or two. Hang tight!
                  </p>
                </div>
              )}
            </div>

            {!rendering && (
              <>
                <div>
                  <p className="mb-2 font-heading font-bold">
                    What should we imagine into your photo?
                  </p>
                  <div className="flex items-center gap-2">
                    <VoiceInputButton
                      baseText={prompt}
                      onTranscript={setPrompt}
                    />
                    <Input
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="like a spaceship landing..."
                      className="h-12 rounded-2xl border-border bg-background text-base"
                      aria-label="What to imagine into the photo"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setPrompt(idea)}
                      className="rounded-full border border-border bg-background px-3 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                    >
                      {idea}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    onClick={makeMovie}
                    disabled={!prompt.trim()}
                    className="w-full rounded-2xl font-bold"
                  >
                    <Wand2 className="size-4" />
                    Bring my imagination to life
                  </Button>
                  <Button
                    onClick={retake}
                    variant="ghost"
                    className="w-full rounded-2xl font-semibold"
                  >
                    <RefreshCw className="size-4" />
                    Take another photo
                  </Button>
                </div>
                {error && (
                  <p className="text-center text-sm text-destructive">
                    {error}
                  </p>
                )}
              </>
            )}
          </div>
        ) : (
          /* Live camera / start screen */
          <div className="flex flex-col gap-4">
            <div
              className={cn(
                'relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2',
                cameraOn ? 'border-border' : 'border-dashed border-border',
              )}
            >
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <video
                ref={videoRef}
                className={cn(
                  'h-full w-full object-cover',
                  cameraOn ? 'block' : 'hidden',
                )}
                playsInline
                muted
              />
              {!cameraOn && (
                <div className="flex flex-col items-center gap-3 p-6 text-center text-muted-foreground">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Camera className="size-7" />
                  </span>
                  <p className="max-w-xs text-pretty leading-relaxed">
                    Point your camera at something around you — your room, the
                    sky, your backyard — and imagine something magical into it.
                  </p>
                </div>
              )}
            </div>

            {cameraOn ? (
              <Button
                onClick={capture}
                size="lg"
                className="w-full rounded-2xl text-base font-bold"
              >
                <Camera className="size-5" />
                Take the photo
              </Button>
            ) : (
              <Button
                onClick={startCamera}
                size="lg"
                className="w-full rounded-2xl text-base font-bold"
              >
                <Camera className="size-5" />
                Open camera
              </Button>
            )}

            {cameraError && (
              <p className="flex items-center justify-center gap-2 text-center text-sm text-destructive">
                <CameraOff className="size-4" />
                {cameraError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
