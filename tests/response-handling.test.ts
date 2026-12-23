import { describe, expect, it } from 'vitest'
import type { UIMessage } from 'ai'
import { normalizeChildInput } from '../lib/child-input'
import { getMessageText } from '../lib/messages'
import { clipSpeechText, MAX_SPEECH_CHARS } from '../lib/speech'
import { hasStoryText, transcriptToText } from '../lib/transcript'

describe('response handling', () => {
  it('joins text parts from a chat message and skips other part types', () => {
    const message = {
      id: 'm1',
      role: 'assistant',
      parts: [
        { type: 'text', text: 'Hello ' },
        { type: 'reasoning', text: 'hidden' },
        { type: 'text', text: 'there' },
      ],
    } as UIMessage

    expect(getMessageText(message)).toBe('Hello there')
  })

  it('returns an empty string when a message has no parts', () => {
    expect(getMessageText({ id: 'm2', role: 'user' } as UIMessage)).toBe('')
  })

  it('labels transcript turns as Child or InnerWorld', () => {
    expect(
      transcriptToText([
        { role: 'user', text: 'My brain is a jungle.' },
        { role: 'assistant', text: 'Are the monkeys loud?' },
      ]),
    ).toBe('Child: My brain is a jungle.\nInnerWorld: Are the monkeys loud?')
  })

  it('treats a blank transcript as having no story to reveal', () => {
    expect(hasStoryText(undefined)).toBe(false)
    expect(hasStoryText([])).toBe(false)
    expect(hasStoryText([{ role: 'user', text: 'A quiet lake.' }])).toBe(true)
  })

  it('normalizes child profile input and defaults a blank name', () => {
    expect(
      normalizeChildInput({
        name: '  ',
        age: ' 9 ',
        diagnoses: [' ADHD ', '', '  '],
        triggers: 'loud' as unknown as string[],
        care_goals: [' ask for help '],
        communication_notes: '  short answers  ',
      }),
    ).toEqual({
      name: 'Explorer',
      age: '9',
      diagnoses: ['ADHD'],
      triggers: [],
      care_goals: ['ask for help'],
      communication_notes: 'short answers',
      medical_history: '',
      medications: '',
      clinician_name: '',
      clinician_contact: '',
    })
  })

  it('clips speech text to the request length limit', () => {
    const long = 'a'.repeat(MAX_SPEECH_CHARS + 25)
    expect(clipSpeechText('hello')).toBe('hello')
    expect(clipSpeechText(long)).toHaveLength(MAX_SPEECH_CHARS)
    expect(clipSpeechText(long)).toBe('a'.repeat(MAX_SPEECH_CHARS))
  })
})
