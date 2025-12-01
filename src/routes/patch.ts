import {Context} from "hono"
import { s3List } from "../lib/s3";

export default async function (c: Context) {
  const cursor = c.req.query('cursor')
  const result = await s3List(c.env as any, cursor || undefined)
  if (!result.ok) {
    return c.json({ status: 500, message: 'List failed' }, 500)
  }
  return c.json({ objects: result.objects, cursor: result.cursor })
}
