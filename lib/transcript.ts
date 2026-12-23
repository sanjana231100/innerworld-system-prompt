export type TranscriptTurn = { role: 'user' | 'assistant'; text: string }

export function transcriptToText(transcript: TranscriptTurn[]): string {
  return transcript
    .map((t) => `${t.role === 'user' ? 'Child' : 'InnerWorld'}: ${t.text}`)
    .join('\n')
}

export function hasStoryText(transcript: TranscriptTurn[] | undefined): boolean {
  return Boolean(transcriptToText(transcript || []).trim())
}
