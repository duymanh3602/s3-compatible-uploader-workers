import {Context} from "hono"
import { s3Get } from "../lib/s3";

export default async function (c: Context) {
  const key = c.req.param('key')

  const res = await s3Get(c.env as any, key)
  if (!res.ok) {
    return new Response('Object Not Found', {status: 404})
  }

  const headers = new Headers()
  const ct = res.headers.get('content-type') || undefined
  const etag = res.headers.get('etag') || undefined
  if (ct) headers.set('content-type', ct)
  if (etag) headers.set('etag', etag)
  headers.set('Access-Control-Allow-Origin', '*')

  return new Response(res.body, {
    headers
  })
}
