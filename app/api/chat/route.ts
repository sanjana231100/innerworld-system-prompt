import { streamText, convertToModelMessages, type UIMessage } from 'ai'
import { INNERWORLD_SYSTEM_PROMPT } from '@/lib/prompts'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: 'openai/gpt-5-mini',
    system: INNERWORLD_SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
