'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import {
  Sparkles,
  Users,
  Plus,
  ChevronRight,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { ChildProfile } from '@/lib/types'
import { ChildProfileForm } from '@/components/dashboard/child-profile-form'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type ChildRow = ChildProfile & { session_count: number }

export function CaregiverDashboard() {
  const router = useRouter()
  const { data, isLoading, mutate } = useSWR<{ children: ChildRow[] }>(
    '/api/children',
    fetcher,
    { refreshInterval: 15000 },
  )
  const children = data?.children ?? []
  const [adding, setAdding] = useState(false)

  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <header className="mb-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            InnerWorld
          </span>
        </Link>
        {!adding && (
          <Button
            onClick={() => setAdding(true)}
            className="rounded-2xl font-bold"
          >
            <Plus className="size-4" />
            Add child
          </Button>
        )}
      </header>

      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold">Care dashboard</h1>
        <p className="text-pretty text-muted-foreground">
          Each child has a private clinical profile that gently personalizes
          their sessions and reports — never labels, just understanding.
        </p>
      </div>

      {adding ? (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-5 font-heading text-2xl font-bold">
            New child profile
          </h2>
          <ChildProfileForm
            saveLabel="Create profile"
            onCancel={() => setAdding(false)}
            onSaved={(child) => {
              setAdding(false)
              mutate()
              router.push(`/dashboard/${child.id}`)
            }}
          />
        </div>
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-3xl" />
          ))}
        </div>
      ) : children.length === 0 ? (
        <EmptyState onAdd={() => setAdding(true)} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {children.map((c) => (
            <Link
              key={c.id}
              href={`/dashboard/${c.id}`}
              className="group flex items-center gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary hover:bg-secondary/30"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary font-heading text-lg font-bold text-primary">
                {c.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-lg font-bold">
                  {c.name}
                  {c.age ? (
                    <span className="ml-2 text-sm font-medium text-muted-foreground">
                      age {c.age}
                    </span>
                  ) : null}
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {c.diagnoses?.slice(0, 2).map((d) => (
                    <Badge
                      key={d}
                      variant="outline"
                      className="rounded-full px-2 py-0 text-[11px]"
                    >
                      {d}
                    </Badge>
                  ))}
                  <Badge
                    variant="secondary"
                    className="rounded-full px-2 py-0 text-[11px]"
                  >
                    <BookOpen className="mr-1 size-3" />
                    {c.session_count}{' '}
                    {Number(c.session_count) === 1 ? 'session' : 'sessions'}
                  </Badge>
                </div>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-border bg-card/50 p-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Users className="size-7" />
      </span>
      <p className="font-heading text-xl font-bold">No children yet</p>
      <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
        Add a child profile with their diagnoses, triggers, and care goals.
        InnerWorld will use it to gently personalize each session and produce
        richer caregiver reports.
      </p>
      <Button onClick={onAdd} className="rounded-2xl font-bold">
        <Plus className="size-4" />
        Add your first child
      </Button>
    </div>
  )
}
