import type { IncomingMessage, ServerResponse } from 'http'
import { generatePDF } from './generator'
import { SnapPDFOptions } from './options'
import { encodeContentDisposition, sanitizeFilename } from './utils'

export interface EndpointOptions extends SnapPDFOptions {
  /** Base URL to prepend to the path (e.g. "https://myapp.com"). */
  baseUrl: string

  /**
   * Glob patterns for allowed paths. If set, requests for paths
   * not matching any pattern will be rejected with 403.
   * Uses simple wildcard matching (e.g. "/reports/*").
   */
  allowedPaths?: string[]
}

interface PDFRequestBody {
  path: string
  filename?: string
}

/**
 * Create a request handler for PDF generation.
 * Works with Express, Fastify (with raw body), or Node http server.
 *
 * Expects a JSON POST body with { path: string, filename?: string }.
 */
export function createPDFEndpoint(endpointOptions: EndpointOptions) {
  const { baseUrl, allowedPaths, ...pdfOptions } = endpointOptions

  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Method not allowed' }))
      return
    }

    try {
      const body = await readBody<PDFRequestBody>(req)

      if (!body.path || typeof body.path !== 'string') {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Missing required field: path' }))
        return
      }

      if (allowedPaths && !matchesAny(body.path, allowedPaths)) {
        res.writeHead(403, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Path not allowed' }))
        return
      }

      const url = `${baseUrl.replace(/\/$/, '')}${body.path}`
      const buffer = await generatePDF(url, pdfOptions)

      const filename = body.filename
        ? sanitizeFilename(body.filename)
        : `${sanitizeFilename(body.path)}.pdf`

      res.writeHead(200, {
        'Content-Type': 'application/pdf',
        'Content-Disposition': encodeContentDisposition(filename),
        'Content-Length': buffer.length,
      })
      res.end(buffer)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'PDF generation failed'
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: message }))
    }
  }
}

function readBody<T>(req: IncomingMessage): Promise<T> {
  // Support pre-parsed body (Express, etc.)
  if ('body' in req && (req as any).body) {
    return Promise.resolve((req as any).body as T)
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString()) as T)
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

function matchesAny(path: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '[^/]*').replace(/\*\*/g, '.*') + '$',
    )
    return regex.test(path)
  })
}
