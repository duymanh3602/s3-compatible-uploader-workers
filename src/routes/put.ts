import {Context} from "hono"
import { s3Put } from "../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')
  const file = await c.req.blob()

  if (!key) {
    return c.text('file name is required', 400)
  }

  const res = await s3Put(c.env as any, key, file, file.type)
  if (!res.ok) {
    const msg = await res.text().catch(() => 'Upload failed')
    return c.text(msg, 400)
  }

  return c.text('Done')
}
