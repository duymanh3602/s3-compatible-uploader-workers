import {Context} from "hono"
import { s3CompleteMultipart, CompletedPart } from "../../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')
  const uploadId = c.req.query('uploadId')

  if (!uploadId) {
    return c.text('uploadId is required', 400)
  }

  interface completeBody {
    parts: { partNumber: number; etag: string }[]
  }

  let body: completeBody

  try {
    body = await c.req.json<completeBody>()
  } catch (e) {
    console.log('parsing complete body failed')
    console.log(e)
    return c.text('invalid json', 400)
  }

  const parts: CompletedPart[] = body.parts.map((p) => ({
    PartNumber: p.partNumber,
    ETag: p.etag,
  }))

  try {
    const res = await s3CompleteMultipart(c.env as any, key, uploadId, parts)
    if (!res.ok) {
      const msg = await res.text().catch(() => 'Complete MPU failed')
      return new Response(msg, {status: 400})
    }
    const etag = res.headers.get('etag') || ''
    return new Response(null, { headers: etag ? { etag } : undefined })
  } catch (e: any) {
    return new Response(e.message, {status: 400})
  }
}
