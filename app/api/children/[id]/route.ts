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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  try {
    await ensureSchema()
    const childRows = await sql`
      SELECT * FROM innerworld_children WHERE id = ${id} LIMIT 1;
    `
    if (!childRows[0]) {
      return Response.json({ error: 'Not found' }, { status: 404 })
    }
    const sessions = await sql`
      SELECT * FROM innerworld_sessions
      WHERE child_id = ${id}
      ORDER BY created_at DESC;
    `
    return Response.json({ child: childRows[0], sessions })
  } catch (err) {
    console.log('[v0] get child failed:', (err as Error).message)
    return Response.json({ error: 'Could not load profile.' }, { status: 500 })
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  try {
    await ensureSchema()
    const input = normalize(await req.json())
    const rows = await sql`
      UPDATE innerworld_children SET
        name = ${input.name},
        age = ${input.age},
        diagnoses = ${JSON.stringify(input.diagnoses)}::jsonb,
        triggers = ${JSON.stringify(input.triggers)}::jsonb,
        care_goals = ${JSON.stringify(input.care_goals)}::jsonb,
        communication_notes = ${input.communication_notes},
        medical_history = ${input.medical_history},
        medications = ${input.medications},
        clinician_name = ${input.clinician_name},
        clinician_contact = ${input.clinician_contact}
      WHERE id = ${id}
      RETURNING *;
    `
    return Response.json({ child: rows[0] })
  } catch (err) {
    console.log('[v0] update child failed:', (err as Error).message)
    return Response.json({ error: 'Could not update profile.' }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  try {
    await ensureSchema()
    await sql`DELETE FROM innerworld_children WHERE id = ${id};`
    return Response.json({ ok: true })
  } catch (err) {
    console.log('[v0] delete child failed:', (err as Error).message)
    return Response.json({ error: 'Could not delete profile.' }, { status: 500 })
  }
}
