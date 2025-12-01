import {Context} from "hono"
import { s3Delete } from "../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')

  const res = await s3Delete(c.env as any, key)
  if (!res.ok) {
    const txt = await res.text().catch(() => '')
    return new Response(txt || 'Delete failed', { status: 400 })
  }

  return new Response(null, {
    status: 204
  })
}
