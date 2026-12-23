import { generateSpeech } from '@/lib/ai'
import { clipSpeechText } from '@/lib/speech'

export const maxDuration = 30

export async function POST(req: Request) {
  const { text, voiceId } = (await req.json()) as {
    text?: string
    voiceId?: string
  }

  if (!text?.trim()) {
    return Response.json({ error: 'No text to speak.' }, { status: 400 })
  }

  // Keep requests snappy and within reasonable limits for a child's message.
  const audio = await generateSpeech(clipSpeechText(text), voiceId)
  if (!audio) {
    return Response.json({ error: 'Could not generate voice.' }, { status: 502 })
  }

  return new Response(audio, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'no-store',
    },
  })
}
