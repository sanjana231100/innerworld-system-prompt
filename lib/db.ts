import { neon } from '@neondatabase/serverless'

const connectionString =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  ''

export const sql = neon(connectionString)

let schemaReady: Promise<void> | null = null

/**
 * Lazily creates the sessions table the first time the app touches the database.
 * Keeps the demo self-contained without a separate migration step.
 */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS innerworld_children (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          age TEXT NOT NULL DEFAULT '',
          diagnoses JSONB NOT NULL DEFAULT '[]'::jsonb,
          triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
          care_goals JSONB NOT NULL DEFAULT '[]'::jsonb,
          communication_notes TEXT NOT NULL DEFAULT '',
          medical_history TEXT NOT NULL DEFAULT '',
          medications TEXT NOT NULL DEFAULT '',
          clinician_name TEXT NOT NULL DEFAULT '',
          clinician_contact TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `
      await sql`
        CREATE TABLE IF NOT EXISTS innerworld_sessions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          child_id UUID REFERENCES innerworld_children(id) ON DELETE CASCADE,
          child_name TEXT NOT NULL DEFAULT 'Explorer',
          title TEXT NOT NULL DEFAULT 'A New World',
          scene_image TEXT,
          scene_description TEXT NOT NULL DEFAULT '',
          transcript JSONB NOT NULL DEFAULT '[]'::jsonb,
          insights JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `
      await sql`
        ALTER TABLE innerworld_sessions
        ADD COLUMN IF NOT EXISTS child_id UUID REFERENCES innerworld_children(id) ON DELETE CASCADE;
      `
    })().catch((err) => {
      schemaReady = null
      throw err
    })
  }
  return schemaReady
}
