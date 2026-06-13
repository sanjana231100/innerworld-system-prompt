'use client'

import Image from 'next/image'
import { Sparkles, RotateCcw, Loader2, Clapperboard, Film } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useVideoGeneration } from '@/lib/use-video-generation'
import type { Insights } from '@/lib/types'

export type RevealData = {
  title: string
  sceneImage: string | null
  childSummary: string
  insights: Insights
}

type WorldRevealProps = {
  loading: boolean
  data: RevealData | null
  onReset: () => void
}

export function WorldReveal({ loading, data, onReset }: WorldRevealProps) {
  const { phase, videoUrl, error, generate, reset } = useVideoGeneration()

  function handleAnimate() {
    if (!data?.sceneImage) return
    const prompt = `Gently bring this scene to life with soft, calm, child-friendly motion. ${data.title}. ${data.childSummary}`.trim()
    generate({ prompt, image: data.sceneImage, duration: 6 })
  }

  const animating = phase === 'starting' || phase === 'rendering'

  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <Loader2 className="size-10 animate-spin text-primary" />
        <p className="font-heading text-xl font-bold">
          Painting your world...
        </p>
        <p className="max-w-xs text-pretty leading-relaxed text-muted-foreground">
          We&apos;re turning everything you imagined into a picture. This takes
          a little moment.
        </p>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="flex size-8 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Sparkles className="size-4" />
        </span>
        <p className="font-heading font-bold">{data.title}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {videoUrl ? (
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
        ) : data.sceneImage ? (
          <div className="overflow-hidden rounded-2xl border-2 border-border">
            <Image
              src={data.sceneImage || '/placeholder.svg'}
              alt={`An illustration of the world called ${data.title}`}
              width={1024}
              height={1024}
              className="h-full w-full object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-2xl border-2 border-dashed border-border text-center text-muted-foreground">
            The picture is resting today, but your story was still heard.
          </div>
        )}

        {data.sceneImage && !videoUrl && (
          <div className="mt-4">
            {animating ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-secondary p-4 text-secondary-foreground">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm font-semibold">
                  Turning your picture into a little movie… this can take a
                  minute or two.
                </span>
              </div>
            ) : (
              <Button
                onClick={handleAnimate}
                variant="secondary"
                className="w-full rounded-2xl font-bold"
              >
                <Clapperboard className="size-4" />
                Animate it
              </Button>
            )}
            {error && (
              <p className="mt-2 text-center text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        )}

        {videoUrl && (
          <Button
            onClick={reset}
            variant="ghost"
            className="mt-3 w-full rounded-2xl font-semibold"
          >
            <Film className="size-4" />
            Back to the picture
          </Button>
        )}

        {data.childSummary && (
          <div className="mt-5 rounded-2xl bg-secondary p-4">
            <p className="text-pretty leading-relaxed text-secondary-foreground">
              {data.childSummary}
            </p>
          </div>
        )}
      </div>

      <div className="border-t border-border p-3">
        <Button
          onClick={onReset}
          variant="secondary"
          className="w-full rounded-2xl font-bold"
        >
          <RotateCcw className="size-4" />
          Imagine a new world
        </Button>
      </div>
    </div>
  )
}
