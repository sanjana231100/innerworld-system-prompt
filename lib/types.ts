export type Insights = {
  themes: string[]
  positive_elements: string[]
  stressors: string[]
  recurring_symbols: string[]
  emotional_intensity: number
  child_summary: string
  caregiver_summary: string
}

export type SessionRecord = {
  id: string
  child_name: string
  title: string
  scene_image: string | null
  scene_description: string
  transcript: { role: 'user' | 'assistant'; text: string }[]
  insights: Insights
  created_at: string
}

export const EMPTY_INSIGHTS: Insights = {
  themes: [],
  positive_elements: [],
  stressors: [],
  recurring_symbols: [],
  emotional_intensity: 0,
  child_summary: '',
  caregiver_summary: '',
}
