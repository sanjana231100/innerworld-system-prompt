import { generateText, generateImage, Output } from 'ai'
import { z } from 'zod'
import { sql, ensureSchema } from '@/lib/db'
import {
  SCENE_PROMPT_INSTRUCTIONS,
  INSIGHTS_PROMPT_INSTRUCTIONS,
} from '@/lib/prompts'
import { EMPTY_INSIGHTS, type Insights } from '@/lib/types'
import { insightsModel, imageModel } from '@/lib/ai'

export const maxDuration = 60

type Turn = { role: 'user' | 'assistant'; text: string }

function transcriptToText(transcript: Turn[]) {
  return transcript
    .map(
      (t) => `${t.role === 'user' ? 'Child' : 'InnerWorld'}: ${t.text}`,
    )
    .join('\n')
}

export async function POST(req: Request) {
  const { childName, transcript } = (await req.json()) as {
    childName?: string
    transcript: Turn[]
  }

  const conversation = transcriptToText(transcript || [])
  if (!conversation.trim()) {
    return Response.json(
      { error: 'There is no story to bring to life yet.' },
      { status: 400 },
    )
  }

  // 1. Turn the conversation into a faithful image prompt + a friendly title.
  const sceneResult = await generateText({
    model: insightsModel,
    system: SCENE_PROMPT_INSTRUCTIONS,
    experimental_output: Output.object({
      schema: z.object({
        title: z
          .string()
          .describe('A short, gentle 2-4 word title for this world'),
        imagePrompt: z
          .string()
          .describe('The detailed illustration prompt for the image model'),
      }),
    }),
    prompt: `Here is the conversation with the child. Build the scene from what they described:\n\n${conversation}`,
  })

  const { title, imagePrompt } = sceneResult.experimental_output

  // 2. In parallel: render the illustration and derive caregiver insights.
  const [imageOutcome, insightsOutcome] = await Promise.allSettled([
    generateImage({
      model: imageModel,
      prompt: `Soft, dreamy, hand-painted children's storybook illustration. ${imagePrompt}. No text or words in the image.`,
    }),
    generateText({
      model: insightsModel,
      system: INSIGHTS_PROMPT_INSTRUCTIONS,
      experimental_output: Output.object({
        schema: z.object({
          themes: z.array(z.string()),
          positive_elements: z.array(z.string()),
          stressors: z.array(z.string()),
          recurring_symbols: z.array(z.string()),
          emotional_intensity: z.number().min(0).max(10),
          child_summary: z.string(),
          caregiver_summary: z.string(),
        }),
      }),
      prompt: `Create the structured caregiver summary from this conversation:\n\n${conversation}`,
    }),
  ])

  let sceneImage: string | null = null
  if (imageOutcome.status === 'fulfilled') {
    const img = imageOutcome.value.image
    sceneImage = `data:${img.mediaType};base64,${img.base64}`
  }

  const insights: Insights =
    insightsOutcome.status === 'fulfilled'
      ? insightsOutcome.value.experimental_output
      : EMPTY_INSIGHTS

  // 3. Persist the session for the caregiver dashboard.
  let sessionId: string | null = null
  try {
    await ensureSchema()
    const rows = await sql`
      INSERT INTO innerworld_sessions
        (child_name, title, scene_image, scene_description, transcript, insights)
      VALUES (
        ${childName?.trim() || 'Explorer'},
        ${title},
        ${sceneImage},
        ${imagePrompt},
        ${JSON.stringify(transcript)}::jsonb,
        ${JSON.stringify(insights)}::jsonb
      )
      RETURNING id;
    `
    sessionId = rows[0]?.id ?? null
  } catch (err) {
    console.log('[v0] failed to persist session:', (err as Error).message)
  }

  return Response.json({
    sessionId,
    title,
    sceneImage,
    sceneDescription: imagePrompt,
    insights,
  })
}
