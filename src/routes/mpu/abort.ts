import {Context} from "hono"
import { s3AbortMultipart } from "../../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')
  const uploadId = c.req.query('uploadId')

  if (!uploadId) {
    return c.text('uploadId is required', 400)
  }

  try {
    const res = await s3AbortMultipart(c.env as any, key, uploadId)
    if (!res.ok) {
      const msg = await res.text().catch(() => 'Abort MPU failed')
      return new Response(msg, {status: 400})
    }
  } catch (error: any) {
    return new Response(error.message, {status: 400})
  }
  return new Response(null, {status: 204})
}
