import { expect, it } from 'vitest'
import app from './index.ts'

it.each([
  ['an unknown path', 'GET', '/api/nope'],
  ['the bare base path', 'GET', '/api'],
  ['a wrong method', 'PUT', '/api/groups'],
])('returns a JSON 404 for %s', async (_, method, path) => {
  const res = await app.request(path, { method }, {})

  expect(res.status).toBe(404)
  expect(res.headers.get('content-type')).toMatch(/^application\/json/)
  expect(await res.json()).toEqual({ error: { message: 'Not found' } })
})
