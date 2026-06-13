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

export type VideoStatus = {
  status: 'pending' | 'done' | 'failed' | 'expired'
  url?: string
}

/**
 * Kick off a video generation job with xAI's grok-imagine-video model.
 * - Text-to-video: pass just a prompt.
 * - Image-to-video: also pass a base64 data URI (or public URL) as `image`,
 *   which becomes the first frame the model animates.
 * Returns a request_id used to poll getVideoStatus().
 */
export async function startVideo({
  prompt,
  image,
  duration = 6,
  resolution = '480p',
}: {
  prompt: string
  image?: string
  duration?: number
  resolution?: '480p' | '720p'
}): Promise<string | null> {
  const apiKey = process.env.XAI_API_KEY
  if (!apiKey) {
    console.log('[v0] XAI_API_KEY missing, skipping video generation')
    return null
  }

  const body: Record<string, unknown> = {
    model: 'grok-imagine-video',
    prompt,
    duration,
    resolution,
  }
  if (image) body.image = image

  const res = await fetch(`${XAI_BASE}/videos/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    console.log('[v0] video start failed:', res.status, await res.text())
    return null
  }

  const json = (await res.json()) as { request_id?: string }
  return json.request_id ?? null
}

/** Check the status of a video generation job by request id. */
export async function getVideoStatus(
  requestId: string,
): Promise<VideoStatus | null> {
  const apiKey = process.env.XAI_API_KEY
  if (!apiKey) return null

  const res = await fetch(`${XAI_BASE}/videos/${requestId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (!res.ok) {
    console.log('[v0] video poll failed:', res.status, await res.text())
    return null
  }

  const json = (await res.json()) as {
    status: VideoStatus['status']
    video?: { url?: string }
  }
  return { status: json.status, url: json.video?.url }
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
