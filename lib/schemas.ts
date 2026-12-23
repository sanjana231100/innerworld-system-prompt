import { z } from 'zod'
import type { Insights } from '@/lib/types'

export const sceneOutputSchema = z.object({
  title: z
    .string()
    .describe('A short, gentle 2-4 word title for this world'),
  imagePrompt: z
    .string()
    .describe('The detailed illustration prompt for the image model'),
})

export const insightsSchema = z.object({
  themes: z.array(z.string()),
  positive_elements: z.array(z.string()),
  stressors: z.array(z.string()),
  recurring_symbols: z.array(z.string()),
  emotional_intensity: z.number().min(0).max(10),
  child_summary: z.string(),
  caregiver_summary: z.string(),
  clinical_observations: z.string(),
  goal_progress: z.string(),
  trigger_responses: z.string(),
})

export type SceneOutput = z.infer<typeof sceneOutputSchema>

export function parseSceneOutput(value: unknown): SceneOutput | null {
  const result = sceneOutputSchema.safeParse(value)
  return result.success ? result.data : null
}

export function parseInsights(value: unknown): Insights | null {
  const result = insightsSchema.safeParse(value)
  return result.success ? result.data : null
}
