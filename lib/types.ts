export type Insights = {
  themes: string[]
  positive_elements: string[]
  stressors: string[]
  recurring_symbols: string[]
  emotional_intensity: number
  child_summary: string
  caregiver_summary: string
  clinical_observations: string
  goal_progress: string
  trigger_responses: string
}

export type SessionRecord = {
  id: string
  child_id: string | null
  child_name: string
  title: string
  scene_image: string | null
  scene_description: string
  transcript: { role: 'user' | 'assistant'; text: string }[]
  insights: Insights
  created_at: string
}

export type ChildProfile = {
  id: string
  name: string
  age: string
  diagnoses: string[]
  triggers: string[]
  care_goals: string[]
  communication_notes: string
  medical_history: string
  medications: string
  clinician_name: string
  clinician_contact: string
  created_at: string
}

/** Fields a caregiver can submit when creating or editing a child profile. */
export type ChildInput = {
  name: string
  age: string
  diagnoses: string[]
  triggers: string[]
  care_goals: string[]
  communication_notes: string
  medical_history: string
  medications: string
  clinician_name: string
  clinician_contact: string
}

export const EMPTY_CHILD_INPUT: ChildInput = {
  name: '',
  age: '',
  diagnoses: [],
  triggers: [],
  care_goals: [],
  communication_notes: '',
  medical_history: '',
  medications: '',
  clinician_name: '',
  clinician_contact: '',
}

export const EMPTY_INSIGHTS: Insights = {
  themes: [],
  positive_elements: [],
  stressors: [],
  recurring_symbols: [],
  emotional_intensity: 0,
  child_summary: '',
  caregiver_summary: '',
  clinical_observations: '',
  goal_progress: '',
  trigger_responses: '',
}
