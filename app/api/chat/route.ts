import { streamText, convertToModelMessages, type UIMessage } from 'ai'
import { buildChatSystemPrompt } from '@/lib/prompts'
import { chatModel } from '@/lib/ai'
import { getChild } from '@/lib/children'

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages, childId }: { messages: UIMessage[]; childId?: string } =
    await req.json()

  const child = await getChild(childId)
  const childContext = child
    ? {
        name: child.name,
        age: child.age,
        diagnoses: child.diagnoses,
        triggers: child.triggers,
        care_goals: child.care_goals,
        communication_notes: child.communication_notes,
        medical_history: child.medical_history,
        medications: child.medications,
      }
    : undefined

  const result = streamText({
    model: chatModel,
    system: buildChatSystemPrompt(childContext),
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
