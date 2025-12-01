import {Context} from "hono"
import { s3UploadPart } from "../../lib/s3";

export default async function (c: Context) {
  const uploadId = c.req.query('uploadId')
  const partNumberStr = c.req.query('partNumber') || ''
  const key = c.req.param('key')

  if (!uploadId) {
    return c.text('uploadId is required', 400)
  }

  if (!partNumberStr) {
    return c.text('partNumber is required', 400)
  }

  const partNumber = Number(partNumberStr)

  if (isNaN(partNumber)) {
    return c.text('partNumber must be a number', 400)
  }

  try {
    const res = await s3UploadPart(c.env as any, key, uploadId, partNumber, c.req.raw.body as any)
    if (!res.ok) {
      const msg = await res.text().catch(() => 'Upload part failed')
      return new Response(msg, {status: 400})
    }
    const etag = res.headers.get('etag') || ''
    return new Response(JSON.stringify({ etag }))
  } catch (error: any) {
    return new Response(error.message, {status: 400})
  }
}
