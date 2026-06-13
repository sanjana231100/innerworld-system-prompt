'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Sparkles, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ExploreExperience } from '@/components/explore-experience'

function ExploreInner() {
  const searchParams = useSearchParams()
  const childId = searchParams.get('child') ?? undefined

  const [started, setStarted] = useState(false)
  const [name, setName] = useState('')
  const [loadingChild, setLoadingChild] = useState(!!childId)

  useEffect(() => {
    if (!childId) return
    let active = true
    fetch(`/api/children/${childId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return
        if (data?.child?.name) setName(data.child.name)
        setLoadingChild(false)
        setStarted(true)
      })
      .catch(() => {
        if (active) setLoadingChild(false)
      })
    return () => {
      active = false
    }
  }, [childId])

  if (loadingChild) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <p className="text-muted-foreground">Getting your world ready…</p>
      </main>
    )
  }

  if (started) {
    return (
      <ExploreExperience
        childName={name.trim() || 'Explorer'}
        childId={childId}
      />
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Sparkles className="size-7" />
        </span>
        <h1 className="text-balance font-heading text-2xl font-bold">
          Welcome to InnerWorld
        </h1>
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">
          This is your safe, playful place to imagine. There are no wrong
          answers here. What may we call you?
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            setStarted(true)
          }}
          className="mt-6 flex flex-col gap-3"
        >
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your first name (optional)"
            className="h-12 rounded-2xl text-center text-base"
            aria-label="Your first name"
            maxLength={40}
          />
          <Button
            type="submit"
            size="lg"
            className="rounded-2xl text-base font-bold"
          >
            Let&apos;s imagine
            <ArrowRight className="size-5" />
          </Button>
        </form>

        <Link
          href="/"
          className="mt-5 inline-block text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          Back home
        </Link>
      </div>
    </main>
  )
}

export default function ExplorePage() {
  return (
    <Suspense fallback={null}>
      <ExploreInner />
    </Suspense>
  )
}
