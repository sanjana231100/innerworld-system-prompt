import { startVideo, getVideoStatus } from '@/lib/ai'

export const maxDuration = 60

/** Start a video generation job. Returns a requestId to poll. */
export async function POST(req: Request) {
  const { prompt, image, duration, resolution } = (await req.json()) as {
    prompt?: string
    image?: string
    duration?: number
    resolution?: '480p' | '720p'
  }

  if (!prompt?.trim()) {
    return Response.json({ error: 'A prompt is required.' }, { status: 400 })
  }

  const requestId = await startVideo({
    prompt: prompt.trim(),
    image,
    duration,
    resolution,
  })

  if (!requestId) {
    return Response.json(
      { error: 'Could not start the movie. Please try again.' },
      { status: 502 },
    )
  }

  return Response.json({ requestId })
}

/** Poll a video job's status: /api/video?id=<requestId>. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id')
  if (!id) {
    return Response.json({ error: 'Missing id.' }, { status: 400 })
  }

  const status = await getVideoStatus(id)
  if (!status) {
    return Response.json(
      { error: 'Could not check the movie status.' },
      { status: 502 },
    )
  }

  return Response.json(status)
}
