import { streamText, convertToModelMessages, type UIMessage } from 'ai'
import { INNERWORLD_SYSTEM_PROMPT } from '@/lib/prompts'
import { chatModel } from '@/lib/ai'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: chatModel,
    system: INNERWORLD_SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
