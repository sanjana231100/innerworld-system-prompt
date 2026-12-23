import { describe, expect, it } from 'vitest'
import { parseInsights, parseSceneOutput } from '../lib/schemas'
import { EMPTY_INSIGHTS } from '../lib/types'

const validInsights = {
  themes: ['school stress'],
  positive_elements: ['quiet corner'],
  stressors: ['loud hallway'],
  recurring_symbols: ['dragon'],
  emotional_intensity: 7,
  child_summary: 'You showed a big dragon and a quiet corner.',
  caregiver_summary: 'The child associated school with a large dragon.',
  clinical_observations: 'This may relate to known sensory load at school.',
  goal_progress: 'The child named a place that felt safer.',
  trigger_responses: 'No known triggers came up in this session.',
}

describe('scene and insights output', () => {
  it('accepts a complete scene object with title and image prompt', () => {
    expect(
      parseSceneOutput({
        title: 'Dragon Hallway',
        imagePrompt: 'A small child beside a paper dragon in a quiet library.',
      }),
    ).toEqual({
      title: 'Dragon Hallway',
      imagePrompt: 'A small child beside a paper dragon in a quiet library.',
    })
  })

  it('refuses scene output that is missing required fields', () => {
    expect(parseSceneOutput({ title: 'Dragon Hallway' })).toBeNull()
    expect(parseSceneOutput({ imagePrompt: 'A quiet library.' })).toBeNull()
    expect(parseSceneOutput('Dragon Hallway')).toBeNull()
  })

  it('accepts a complete insights object', () => {
    expect(parseInsights(validInsights)).toEqual(validInsights)
  })

  it('accepts the empty insights fallback used when generation fails', () => {
    expect(parseInsights(EMPTY_INSIGHTS)).toEqual(EMPTY_INSIGHTS)
  })

  it('refuses insights that omit required fields', () => {
    const missing = { ...validInsights } as Record<string, unknown>
    delete missing.caregiver_summary
    expect(parseInsights(missing)).toBeNull()
    expect(parseInsights({})).toBeNull()
  })

  it('refuses insights whose list fields are not arrays of strings', () => {
    expect(parseInsights({ ...validInsights, themes: 'school stress' })).toBeNull()
    expect(parseInsights({ ...validInsights, stressors: [1, 2] })).toBeNull()
  })

  it('keeps emotional intensity inside the 0 to 10 range', () => {
    expect(parseInsights({ ...validInsights, emotional_intensity: 0 })?.emotional_intensity).toBe(0)
    expect(parseInsights({ ...validInsights, emotional_intensity: 10 })?.emotional_intensity).toBe(10)
    expect(parseInsights({ ...validInsights, emotional_intensity: -1 })).toBeNull()
    expect(parseInsights({ ...validInsights, emotional_intensity: 11 })).toBeNull()
    expect(parseInsights({ ...validInsights, emotional_intensity: '7' })).toBeNull()
  })
})
