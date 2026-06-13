'use client'

import { useState } from 'react'
import { Loader2, Save, Heart, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { TagInput } from '@/components/dashboard/tag-input'
import { EMPTY_CHILD_INPUT, type ChildInput, type ChildProfile } from '@/lib/types'

export function ChildProfileForm({
  initial,
  onSaved,
  onCancel,
  saveLabel = 'Save profile',
}: {
  initial?: ChildProfile
  onSaved: (child: ChildProfile) => void
  onCancel?: () => void
  saveLabel?: string
}) {
  const [form, setForm] = useState<ChildInput>(
    initial
      ? {
          name: initial.name,
          age: initial.age,
          diagnoses: initial.diagnoses ?? [],
          triggers: initial.triggers ?? [],
          care_goals: initial.care_goals ?? [],
          communication_notes: initial.communication_notes,
          medical_history: initial.medical_history,
          medications: initial.medications,
          clinician_name: initial.clinician_name,
          clinician_contact: initial.clinician_contact,
        }
      : { ...EMPTY_CHILD_INPUT },
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set<K extends keyof ChildInput>(key: K, value: ChildInput[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Please enter the child&apos;s name.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(
        initial ? `/api/children/${initial.id}` : '/api/children',
        {
          method: initial ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        },
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Could not save profile.')
      onSaved(data.child)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-7">
      <section className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 font-heading text-lg font-bold">
          <Heart className="size-5 text-primary" />
          About the child
        </h3>
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <Field label="Name" htmlFor="name">
            <Input
              id="name"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="First name"
              className="h-10 rounded-xl"
              maxLength={60}
            />
          </Field>
          <Field label="Age" htmlFor="age">
            <Input
              id="age"
              value={form.age}
              onChange={(e) => set('age', e.target.value)}
              placeholder="e.g. 8"
              className="h-10 rounded-xl"
              maxLength={12}
            />
          </Field>
        </div>
        <TagInput
          id="diagnoses"
          label="Diagnoses / conditions"
          values={form.diagnoses}
          onChange={(v) => set('diagnoses', v)}
          placeholder="e.g. ASD, ADHD, anxiety — press Enter"
        />
        <TagInput
          id="triggers"
          label="Triggers & sensitivities"
          values={form.triggers}
          onChange={(v) => set('triggers', v)}
          placeholder="e.g. loud noises, separation — press Enter"
        />
        <TagInput
          id="care_goals"
          label="Care goals"
          values={form.care_goals}
          onChange={(v) => set('care_goals', v)}
          placeholder="e.g. naming emotions — press Enter"
        />
        <Field label="Communication notes" htmlFor="communication_notes">
          <Textarea
            id="communication_notes"
            value={form.communication_notes}
            onChange={(e) => set('communication_notes', e.target.value)}
            placeholder="How does this child communicate best? (e.g. short sentences, loves metaphors, mostly nonverbal)"
            className="min-h-20 rounded-xl"
          />
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <h3 className="flex items-center gap-2 font-heading text-lg font-bold">
          <Stethoscope className="size-5 text-primary" />
          Medical & clinical
        </h3>
        <Field label="Medical history" htmlFor="medical_history">
          <Textarea
            id="medical_history"
            value={form.medical_history}
            onChange={(e) => set('medical_history', e.target.value)}
            placeholder="Relevant background, prior assessments, etc."
            className="min-h-20 rounded-xl"
          />
        </Field>
        <Field label="Current medications" htmlFor="medications">
          <Textarea
            id="medications"
            value={form.medications}
            onChange={(e) => set('medications', e.target.value)}
            placeholder="Medication names, dosages, notes"
            className="min-h-16 rounded-xl"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Clinician / therapist" htmlFor="clinician_name">
            <Input
              id="clinician_name"
              value={form.clinician_name}
              onChange={(e) => set('clinician_name', e.target.value)}
              placeholder="Name"
              className="h-10 rounded-xl"
            />
          </Field>
          <Field label="Clinician contact" htmlFor="clinician_contact">
            <Input
              id="clinician_contact"
              value={form.clinician_contact}
              onChange={(e) => set('clinician_contact', e.target.value)}
              placeholder="Email or phone"
              className="h-10 rounded-xl"
            />
          </Field>
        </div>
      </section>

      {error && (
        <p className="text-sm font-medium text-destructive">{error}</p>
      )}

      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={saving}
          className="rounded-2xl font-bold"
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {saveLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="rounded-2xl font-bold"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  )
}
