import { sql, ensureSchema } from '@/lib/db'
import type { ChildProfile } from '@/lib/types'

/** Loads a single child profile by id, or null if not found / no id given. */
export async function getChild(
  id?: string | null,
): Promise<ChildProfile | null> {
  if (!id) return null
  try {
    await ensureSchema()
    const rows = await sql`
      SELECT * FROM innerworld_children WHERE id = ${id} LIMIT 1;
    `
    return (rows[0] as ChildProfile) ?? null
  } catch (err) {
    console.log('[v0] getChild failed:', (err as Error).message)
    return null
  }
}
