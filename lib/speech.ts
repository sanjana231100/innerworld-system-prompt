export const MAX_SPEECH_CHARS = 800

export function clipSpeechText(text: string): string {
  return text.slice(0, MAX_SPEECH_CHARS)
}
