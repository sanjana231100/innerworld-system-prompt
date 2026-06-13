import { sql, ensureSchema } from '@/lib/db'
import type { ChildInput } from '@/lib/types'

export const maxDuration = 30

function normalize(body: Partial<ChildInput>): ChildInput {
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

export async function GET() {
  try {
    await ensureSchema()
    const children = await sql`
      SELECT c.*,
        (SELECT COUNT(*) FROM innerworld_sessions s WHERE s.child_id = c.id) AS session_count
      FROM innerworld_children c
      ORDER BY c.created_at DESC;
    `
    return Response.json({ children })
  } catch (err) {
    console.log('[v0] list children failed:', (err as Error).message)
    return Response.json({ children: [] })
  }
}

export async function POST(req: Request) {
  try {
    await ensureSchema()
    const input = normalize(await req.json())
    const rows = await sql`
      INSERT INTO innerworld_children
        (name, age, diagnoses, triggers, care_goals, communication_notes,
         medical_history, medications, clinician_name, clinician_contact)
      VALUES (
        ${input.name}, ${input.age},
        ${JSON.stringify(input.diagnoses)}::jsonb,
        ${JSON.stringify(input.triggers)}::jsonb,
        ${JSON.stringify(input.care_goals)}::jsonb,
        ${input.communication_notes}, ${input.medical_history},
        ${input.medications}, ${input.clinician_name}, ${input.clinician_contact}
      )
      RETURNING *;
    `
    return Response.json({ child: rows[0] }, { status: 201 })
  } catch (err) {
    console.log('[v0] create child failed:', (err as Error).message)
    return Response.json({ error: 'Could not save profile.' }, { status: 500 })
  }
}
