'use client'

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import type { SessionRecord } from '@/lib/types'
import {
  Sun,
  CloudRain,
  Shapes,
  MessageSquare,
  Stethoscope,
  Target,
  ShieldAlert,
} from 'lucide-react'

function BadgeList({
  items,
  variant = 'secondary',
}: {
  items: string[]
  variant?: 'secondary' | 'outline'
}) {
  if (!items?.length) {
    return <p className="text-sm text-muted-foreground">None noted.</p>
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <Badge
          key={`${item}-${i}`}
          variant={variant}
          className="rounded-full px-3 py-1 text-sm font-medium"
        >
          {item}
        </Badge>
      ))}
    </div>
  )
}

export function SessionDetail({ session }: { session: SessionRecord }) {
  const { insights } = session
  const intensity = Math.max(0, Math.min(10, insights?.emotional_intensity ?? 0))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-heading text-2xl font-bold">{session.title}</p>
        <p className="text-muted-foreground">
          {session.child_name} ·{' '}
          {new Date(session.created_at).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </p>
      </div>

      {session.scene_image && (
        <div className="overflow-hidden rounded-2xl border-2 border-border">
          <Image
            src={session.scene_image || '/placeholder.svg'}
            alt={`Illustration of ${session.title}`}
            width={1024}
            height={1024}
            className="h-full w-full object-cover"
            unoptimized
          />
        </div>
      )}

      <div className="rounded-2xl border border-border bg-secondary/50 p-5">
        <p className="mb-2 font-heading font-bold">Caregiver summary</p>
        <p className="text-pretty leading-relaxed">
          {insights?.caregiver_summary || 'No summary available.'}
        </p>
      </div>

      {(insights?.clinical_observations ||
        insights?.goal_progress ||
        insights?.trigger_responses) && (
        <div className="grid gap-3">
          {insights?.clinical_observations && (
            <ClinicalNote
              icon={Stethoscope}
              label="Clinical observations"
              text={insights.clinical_observations}
            />
          )}
          {insights?.goal_progress && (
            <ClinicalNote
              icon={Target}
              label="Care goal progress"
              text={insights.goal_progress}
            />
          )}
          {insights?.trigger_responses && (
            <ClinicalNote
              icon={ShieldAlert}
              label="Trigger responses"
              text={insights.trigger_responses}
            />
          )}
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="font-heading font-bold">Emotional intensity</p>
          <span className="text-sm font-semibold text-muted-foreground">
            {intensity} / 10
          </span>
        </div>
        <Progress value={intensity * 10} className="h-3" />
      </div>

      <Separator />

      <div className="grid gap-6 sm:grid-cols-2">
        <Section icon={Shapes} label="Themes">
          <BadgeList items={insights?.themes ?? []} variant="outline" />
        </Section>
        <Section icon={Shapes} label="Recurring symbols">
          <BadgeList items={insights?.recurring_symbols ?? []} variant="outline" />
        </Section>
        <Section icon={Sun} label="Positive elements">
          <BadgeList items={insights?.positive_elements ?? []} />
        </Section>
        <Section icon={CloudRain} label="Stressors">
          <BadgeList items={insights?.stressors ?? []} />
        </Section>
      </div>

      <Separator />

      <Section icon={MessageSquare} label="Conversation">
        <div className="space-y-3">
          {session.transcript?.map((turn, i) => (
            <div key={i} className="text-sm leading-relaxed">
              <span className="font-semibold">
                {turn.role === 'user' ? session.child_name : 'InnerWorld'}:
              </span>{' '}
              <span className="text-muted-foreground">{turn.text}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}

function ClinicalNote({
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

function Section({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 font-heading font-bold">
        <Icon className="size-4 text-primary" />
        {label}
      </p>
      {children}
    </div>
  )
}
