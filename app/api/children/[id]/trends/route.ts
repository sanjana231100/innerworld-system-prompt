import { generateText } from 'ai'
import { sql, ensureSchema } from '@/lib/db'
import { TREND_PROMPT_INSTRUCTIONS, buildChildContextBlock } from '@/lib/prompts'
import { insightsModel } from '@/lib/ai'
import type { ChildProfile, SessionRecord } from '@/lib/types'

export const maxDuration = 45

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
    const child = childRows[0] as ChildProfile | undefined
    if (!child) return Response.json({ error: 'Not found' }, { status: 404 })

    const sessions = (await sql`
      SELECT * FROM innerworld_sessions
      WHERE child_id = ${id}
      ORDER BY created_at ASC;
    `) as SessionRecord[]

    if (sessions.length === 0) {
      return Response.json({ overview: '', points: [] })
    }

    const points = sessions.map((s) => ({
      date: s.created_at,
      title: s.title,
      intensity: s.insights?.emotional_intensity ?? 0,
      themes: s.insights?.themes ?? [],
    }))

    const timeline = sessions
      .map((s, i) => {
        const d = new Date(s.created_at).toLocaleDateString()
        const ins = s.insights
        return `Session ${i + 1} (${d}) "${s.title}":
- intensity: ${ins?.emotional_intensity ?? 0}/10
- themes: ${(ins?.themes ?? []).join(', ') || 'none'}
- stressors: ${(ins?.stressors ?? []).join(', ') || 'none'}
- positives: ${(ins?.positive_elements ?? []).join(', ') || 'none'}
- caregiver note: ${ins?.caregiver_summary ?? ''}`
      })
      .join('\n\n')

    const result = await generateText({
      model: insightsModel,
      system: TREND_PROMPT_INSTRUCTIONS,
      prompt: `${buildChildContextBlock({
        name: child.name,
        age: child.age,
        diagnoses: child.diagnoses,
        triggers: child.triggers,
        care_goals: child.care_goals,
        communication_notes: child.communication_notes,
        medical_history: child.medical_history,
        medications: child.medications,
      })}\n\nSESSION TIMELINE (oldest to newest):\n\n${timeline}\n\nWrite the longitudinal progress overview now.`,
    })

    return Response.json({ overview: result.text, points })
  } catch (err) {
    console.log('[v0] trends failed:', (err as Error).message)
    return Response.json({ overview: '', points: [] }, { status: 200 })
  }
}
