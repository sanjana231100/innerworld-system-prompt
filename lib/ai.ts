import { xai } from '@ai-sdk/xai'

// Central place to pick xAI models so every route stays consistent.
// Auth uses the XAI_API_KEY environment variable.
export const chatModel = xai('grok-4-fast-non-reasoning')
export const insightsModel = xai('grok-4-fast-non-reasoning')
export const imageModel = xai.imageModel('grok-imagine-image')
