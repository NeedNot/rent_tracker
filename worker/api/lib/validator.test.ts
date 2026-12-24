import { Hono } from 'hono'
import { testClient } from 'hono/testing'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'
import { onError } from './errors.ts'
import { zValidator } from './validator.ts'

const app = new Hono()
  .post('/required', zValidator('json', z.object({ name: z.string() })), (c) =>
    c.json(c.req.valid('json')),
  )
  .patch(
    '/optional',
    zValidator('json', z.object({ name: z.string().optional() })),
    (c) => c.json(c.req.valid('json')),
  )
  .get('/query', zValidator('query', z.object({ name: z.string() })), (c) =>
    c.json(c.req.valid('query')),
  )
  .onError(onError)

const body = JSON.stringify({ name: 'Bo' })

// A Uint8Array body gets no default Content-Type; a string gets text/plain.
const send = (path: string, method: string, contentType?: string) =>
  app.request(path, {
    method,
    body: new TextEncoder().encode(body),
    headers: contentType === undefined ? {} : { 'Content-Type': contentType },
  })

describe('zValidator json Content-Type', () => {
  it.each([
    undefined,
    '',
    'text/plain',
    'text/plain;charset=UTF-8',
    'application/x-www-form-urlencoded',
    'application/jsonp',
    'text/plain; application/json',
  ])('returns 415 for %j', async (contentType) => {
    const res = await send('/required', 'POST', contentType)

    expect(res.status).toBe(415)
    expect(await res.json()).toEqual({
      error: { message: 'Content-Type must be application/json' },
    })
  })

  it('returns 415 even when the schema accepts an empty object', async () => {
    const res = await send('/optional', 'PATCH')

    expect(res.status).toBe(415)
  })

  it.each([
    'application/json',
    'application/json; charset=utf-8',
    'application/json ;charset=utf-8',
    'Application/JSON',
    'application/merge-patch+json',
  ])('accepts %j', async (contentType) => {
    const res = await send('/required', 'POST', contentType)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ name: 'Bo' })
  })

  it('accepts the typed client', async () => {
    const res = await testClient(app).required.$post({ json: { name: 'Bo' } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ name: 'Bo' })
  })

  it('still returns 400 with issues for an invalid JSON body', async () => {
    const res = await app.request('/required', {
      method: 'POST',
      body: '{}',
      headers: { 'Content-Type': 'application/json' },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: {
        message: 'Invalid request',
        issues: {
          errors: [],
          properties: { name: { errors: [expect.any(String)] } },
        },
      },
    })
  })

  it('does not check Content-Type for other targets', async () => {
    const res = await app.request('/query?name=Bo')

    expect(res.status).toBe(200)
  })
})
