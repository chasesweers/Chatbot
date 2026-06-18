import type { VercelRequest, VercelResponse } from './_types'
import { getHealth } from '../server/src/handler'

// Vercel serverless function for GET /api/v1/ai/health (via vercel.json rewrite).
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json(getHealth())
}
