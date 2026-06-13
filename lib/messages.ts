import type { UIMessage } from 'ai'

export function getMessageText(message: UIMessage): string {
  if (!message.parts || !Array.isArray(message.parts)) return ''
  return message.parts
    .filter((p): p is { type: 'text'; text: string } => p.type === 'text')
    .map((p) => p.text)
    .join('')
}

export const GREETING =
  "Hi there! I'm so happy you're here. I love hearing about the worlds inside our minds. If your brain were a place today, what would it look like?"
