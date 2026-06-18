/**
 * Minimal structural types for Vercel Node serverless functions, so this repo
 * carries no build-time dependency on @vercel/node. Vercel supplies the actual
 * request/response objects at deploy time; these shapes cover only what the
 * adapters in this folder use.
 */
export interface VercelRequest {
  method?: string
  query: Record<string, string | string[] | undefined>
  headers: Record<string, string | string[] | undefined>
  /** Parsed JSON body (Vercel parses application/json automatically). */
  body: unknown
}

export interface VercelResponse {
  status(code: number): VercelResponse
  json(body: unknown): void
  writeHead(statusCode: number, headers: Record<string, string>): VercelResponse
  write(chunk: string): boolean
  end(): void
  readonly writableEnded: boolean
}
