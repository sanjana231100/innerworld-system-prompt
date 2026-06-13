import { xai } from '@ai-sdk/xai'

// Central place to pick xAI models so every route stays consistent.
// Auth uses the XAI_API_KEY environment variable.
export const chatModel = xai('grok-4-fast-non-reasoning')
export const insightsModel = xai('grok-4-fast-non-reasoning')

const XAI_BASE = 'https://api.x.ai/v1'

/**
 * Generate a scene illustration with xAI's image API.
 * xAI returns a temporary image URL, so we download it and inline it as a
 * base64 data URL — that way the dashboard keeps working after the URL expires.
 */
export async function generateSceneImage(
  prompt: string,
): Promise<string | null> {
  const apiKey = process.env.XAI_API_KEY
  if (!apiKey) {
    console.log('[v0] XAI_API_KEY missing, skipping image generation')
    return null
  }

  const res = await fetch(`${XAI_BASE}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model: 'grok-imagine-image-quality', prompt }),
  })

  if (!res.ok) {
    console.log('[v0] image generation failed:', res.status, await res.text())
    return null
  }

  const json = (await res.json()) as {
    data?: { url?: string }[]
  }
  const url = json.data?.[0]?.url
  if (!url) return null

  try {
    const imgRes = await fetch(url)
    if (!imgRes.ok) return url
    const buf = Buffer.from(await imgRes.arrayBuffer())
    const mime = imgRes.headers.get('content-type') || 'image/jpeg'
    return `data:${mime};base64,${buf.toString('base64')}`
  } catch {
    // Fall back to the temporary URL if inlining fails.
    return url
  }
}

/** Convert text to speech with xAI and return the raw MP3 bytes. */
export async function generateSpeech(
  text: string,
  voiceId = 'eve',
): Promise<ArrayBuffer | null> {
  const apiKey = process.env.XAI_API_KEY
  if (!apiKey) return null

  const res = await fetch(`${XAI_BASE}/tts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ text, voice_id: voiceId, language: 'en' }),
  })

  if (!res.ok) {
    console.log('[v0] tts failed:', res.status, await res.text())
    return null
  }
  return res.arrayBuffer()
}
