import {Context} from "hono"
import { s3CreateMultipart } from "../../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')

  const res = await s3CreateMultipart(c.env as any, key)
  if (res instanceof Response) {
    const text = await res.text().catch(() => 'Create MPU failed')
    return c.text(text, 400)
  }

  return c.json({
    key,
    uploadId: res.uploadId
  })
}
