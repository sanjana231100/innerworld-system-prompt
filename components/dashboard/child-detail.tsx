'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import useSWR from 'swr'
import {
  Sparkles,
  ChevronLeft,
  Pencil,
  Trash2,
  Play,
  Activity,
  Stethoscope,
  Target,
  ShieldAlert,
  MessageCircle,
  Pill,
  UserRound,
  TrendingUp,
  Loader2,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { ChildProfile, SessionRecord } from '@/lib/types'
import { ChildProfileForm } from '@/components/dashboard/child-profile-form'
import { SessionDetail } from '@/components/dashboard/session-detail'
import { TrendChart } from '@/components/dashboard/trend-chart'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type TrendData = {
  overview: string
  points: { date: string; title: string; intensity: number; themes: string[] }[]
}

export function ChildDetail({ childId }: { childId: string }) {
  const router = useRouter()
  const { data, isLoading, mutate } = useSWR<{
    child: ChildProfile
    sessions: SessionRecord[]
  }>(`/api/children/${childId}`, fetcher, { refreshInterval: 15000 })

  const { data: trends } = useSWR<TrendData>(
    `/api/children/${childId}/trends`,
    fetcher,
  )

  const [editing, setEditing] = useState(false)
  const [openSession, setOpenSession] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-6">
        <Skeleton className="mb-6 h-10 w-48 rounded-xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </main>
    )
  }

  const child = data?.child
  const sessions = data?.sessions ?? []

  if (!child) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-16 text-center">
        <p className="font-heading text-xl font-bold">Profile not found</p>
        <Button
          render={<Link href="/dashboard" />}
          nativeButton={false}
          className="mt-4 rounded-2xl font-bold"
        >
          Back to all children
        </Button>
      </main>
    )
  }

  async function handleDelete() {
    if (
      !confirm(
        `Delete ${child!.name}'s profile and all their sessions? This cannot be undone.`,
      )
    )
      return
    setDeleting(true)
    await fetch(`/api/children/${childId}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  const selectedSession =
    sessions.find((s) => s.id === openSession) ?? null

  const avgIntensity =
    sessions.length > 0
      ? (
          sessions.reduce(
            (sum, s) => sum + (s.insights?.emotional_intensity ?? 0),
            0,
          ) / sessions.length
        ).toFixed(1)
      : '—'

  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/dashboard"
          className="flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-4" />
          All children
        </Link>
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="font-heading font-bold tracking-tight">
            InnerWorld
          </span>
        </Link>
      </header>

      {editing ? (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-5 font-heading text-2xl font-bold">
            Edit {child.name}&apos;s profile
          </h2>
          <ChildProfileForm
            initial={child}
            saveLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false)
              mutate()
            }}
          />
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-bold">{child.name}</h1>
              <p className="text-muted-foreground">
                {child.age ? `Age ${child.age} · ` : ''}
                {sessions.length}{' '}
                {sessions.length === 1 ? 'session' : 'sessions'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                render={<Link href={`/explore?child=${child.id}`} />}
                nativeButton={false}
                className="rounded-2xl font-bold"
              >
                <Play className="size-4" />
                Start session
              </Button>
              <Button
                variant="secondary"
                onClick={() => setEditing(true)}
                className="rounded-2xl font-bold"
              >
                <Pencil className="size-4" />
                Edit
              </Button>
              <Button
                variant="ghost"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-2xl font-bold text-destructive hover:text-destructive"
              >
                {deleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                Delete
              </Button>
            </div>
          </div>

          {/* Clinical profile card */}
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            <ProfileCard label="Diagnoses / conditions" tags={child.diagnoses} />
            <ProfileCard
              label="Triggers & sensitivities"
              tags={child.triggers}
            />
            <ProfileCard label="Care goals" tags={child.care_goals} />
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <UserRound className="size-4" />
                Clinician
              </p>
              {child.clinician_name || child.clinician_contact ? (
                <div className="text-sm">
                  <p className="font-semibold">
                    {child.clinician_name || 'Not specified'}
                  </p>
                  <p className="text-muted-foreground">
                    {child.clinician_contact}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Not specified.</p>
              )}
            </div>
          </div>

          {(child.communication_notes ||
            child.medical_history ||
            child.medications) && (
            <div className="mb-8 grid gap-4 md:grid-cols-3">
              {child.communication_notes && (
                <NoteCard
                  icon={MessageCircle}
                  label="Communication"
                  text={child.communication_notes}
                />
              )}
              {child.medical_history && (
                <NoteCard
                  icon={Stethoscope}
                  label="Medical history"
                  text={child.medical_history}
                />
              )}
              {child.medications && (
                <NoteCard
                  icon={Pill}
                  label="Medications"
                  text={child.medications}
                />
              )}
            </div>
          )}

          {/* Trends */}
          <div className="mb-8 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold">
                <TrendingUp className="size-5 text-primary" />
                Progress over time
              </h2>
              <Badge variant="secondary" className="rounded-full">
                <Activity className="mr-1 size-3.5" />
                Avg {avgIntensity}/10
              </Badge>
            </div>
            {sessions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Trends will appear here once {child.name} brings a few worlds to
                life.
              </p>
            ) : (
              <div className="flex flex-col gap-5">
                <TrendChart points={trends?.points ?? []} />
                {trends?.overview ? (
                  <div className="rounded-2xl border border-border bg-secondary/40 p-5">
                    <p className="mb-2 text-sm font-bold text-primary">
                      Longitudinal overview
                    </p>
                    <p className="whitespace-pre-line text-pretty text-sm leading-relaxed">
                      {trends.overview}
                    </p>
                  </div>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Generating progress overview…
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Sessions */}
          <h2 className="mb-4 font-heading text-xl font-bold">Sessions</h2>
          {sessions.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-border bg-card/50 p-10 text-center">
              <p className="font-heading text-lg font-bold">No sessions yet</p>
              <p className="mx-auto mt-1 max-w-sm text-pretty text-sm text-muted-foreground">
                Tap “Start session” to begin an imaginative conversation. Each
                world {child.name} shares will appear here with insights.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setOpenSession(s.id)}
                  className="flex gap-3 rounded-2xl border border-border bg-card p-3 text-left transition-colors hover:bg-secondary/40"
                >
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                    {s.scene_image && (
                      <Image
                        src={s.scene_image || '/placeholder.svg'}
                        alt=""
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading font-bold">{s.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      · intensity {s.insights?.emotional_intensity ?? 0}/10
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {(s.insights?.themes ?? []).slice(0, 3).map((t) => (
                        <Badge
                          key={t}
                          variant="outline"
                          className="rounded-full px-2 py-0 text-[11px]"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Session detail modal */}
      {selectedSession && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/40 p-4 backdrop-blur-sm"
          onClick={() => setOpenSession(null)}
        >
          <div
            className="my-8 w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex justify-end">
              <Button
                variant="ghost"
                onClick={() => setOpenSession(null)}
                className="rounded-2xl font-bold"
              >
                Close
              </Button>
            </div>
            <SessionDetail session={selectedSession} />
          </div>
        </div>
      )}
    </main>
  )
}

function ProfileCard({ label, tags }: { label: string; tags: string[] }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        {label === 'Care goals' ? (
          <Target className="size-4" />
        ) : label.startsWith('Triggers') ? (
          <ShieldAlert className="size-4" />
        ) : (
          <Stethoscope className="size-4" />
        )}
        {label}
      </p>
      {tags?.length ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <Badge
              key={t}
              variant="secondary"
              className="rounded-full px-3 py-1 font-medium"
            >
              {t}
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">None recorded.</p>
      )}
    </div>
  )
}

function NoteCard({
  icon: Icon,
  label,
  text,
}: {
  icon: React.ElementType
  label: string
  text: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="mb-1 flex items-center gap-2 text-sm font-bold text-primary">
        <Icon className="size-4" />
        {label}
      </p>
      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
        {text}
      </p>
    </div>
  )
}
