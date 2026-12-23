import type { ChildInput } from '@/lib/types'

export function normalizeChildInput(body: Partial<ChildInput>): ChildInput {
  const arr = (v: unknown) =>
    Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : []
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  return {
    name: str(body.name) || 'Explorer',
    age: str(body.age),
    diagnoses: arr(body.diagnoses),
    triggers: arr(body.triggers),
    care_goals: arr(body.care_goals),
    communication_notes: str(body.communication_notes),
    medical_history: str(body.medical_history),
    medications: str(body.medications),
    clinician_name: str(body.clinician_name),
    clinician_contact: str(body.clinician_contact),
  }
}
