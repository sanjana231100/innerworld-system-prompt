import { sql, ensureSchema } from '@/lib/db'

export const maxDuration = 30

export async function GET() {
  try {
    await ensureSchema()
    const rows = await sql`
      SELECT id, child_name, title, scene_image, scene_description,
             transcript, insights, created_at
      FROM innerworld_sessions
      ORDER BY created_at DESC
      LIMIT 100;
    `
    return Response.json({ sessions: rows })
  } catch (err) {
    console.log('[v0] failed to load sessions:', (err as Error).message)
    return Response.json({ sessions: [], error: 'Could not load sessions.' })
  }
}
