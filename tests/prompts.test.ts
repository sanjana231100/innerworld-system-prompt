import { describe, expect, it } from 'vitest'
import {
  INNERWORLD_SYSTEM_PROMPT,
  INSIGHTS_PROMPT_INSTRUCTIONS,
  buildChatSystemPrompt,
  buildChildContextBlock,
  buildInsightsSystemPrompt,
} from '../lib/prompts'

const child = {
  name: 'Mira',
  age: '8',
  diagnoses: ['ADHD'],
  triggers: ['loud rooms'],
  care_goals: ['ask for a break'],
  communication_notes: '  prefers short sentences  ',
  medical_history: '  none of note  ',
  medications: '  none  ',
}

describe('prompt building', () => {
  it('returns the base chat prompt when no child is given', () => {
    expect(buildChatSystemPrompt()).toBe(INNERWORLD_SYSTEM_PROMPT)
  })

  it('keeps the child chat prompt private and includes recorded context', () => {
    const prompt = buildChatSystemPrompt(child)
    expect(prompt.startsWith(INNERWORLD_SYSTEM_PROMPT)).toBe(true)
    expect(prompt).toContain('PRIVATE CARE CONTEXT')
    expect(prompt).toContain('never reveal or reference this directly to the child')
    expect(prompt).toContain('Name: Mira (age 8)')
    expect(prompt).toContain('Diagnoses / conditions: ADHD')
    expect(prompt).toContain('Known triggers & sensitivities: loud rooms')
    expect(prompt).toContain('Care goals: ask for a break')
    expect(prompt).toContain('Communication notes: prefers short sentences')
    expect(prompt).toContain('never spoken aloud')
  })

  it('fills missing child context fields with none recorded', () => {
    const block = buildChildContextBlock({ name: 'Sam' })
    expect(block).toContain('Name: Sam')
    expect(block).not.toContain('(age ')
    expect(block).toContain('Diagnoses / conditions: none recorded')
    expect(block).toContain('Known triggers & sensitivities: none recorded')
    expect(block).toContain('Care goals: none recorded')
    expect(block).toContain('Communication notes: none recorded')
    expect(block).toContain('Relevant medical history: none recorded')
    expect(block).toContain('Current medications: none recorded')
  })

  it('returns the base insights instructions when no child is given', () => {
    expect(buildInsightsSystemPrompt()).toBe(INSIGHTS_PROMPT_INSTRUCTIONS)
  })

  it('adds child-specific caregiver guidance to the insights prompt', () => {
    const prompt = buildInsightsSystemPrompt(child)
    expect(prompt.startsWith(INSIGHTS_PROMPT_INSTRUCTIONS)).toBe(true)
    expect(prompt).toContain('PRIVATE CARE CONTEXT')
    expect(prompt).toContain('Name: Mira (age 8)')
    expect(prompt).toContain(
      'Use this context to make clinical_observations, goal_progress, and trigger_responses specific to THIS child.',
    )
    expect(prompt).toContain('never assign new diagnoses')
  })
})
