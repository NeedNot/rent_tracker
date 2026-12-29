import { DrizzleQueryError } from 'drizzle-orm'
import { Hono } from 'hono'
import { bearerAuth } from 'hono/bearer-auth'
import { HTTPException } from 'hono/http-exception'
import { afterEach, describe, expect, it, vi } from 'vitest'
import * as z from 'zod'
import { onError } from './errors.ts'
import { zValidator } from './validator.ts'

const respondTo = (err: Error) =>
  new Hono()
    .get('/', () => {
      throw err
    })
    .onError(onError)
    .request('/')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('onError', () => {
  it('gives an error without a message a fallback and keeps its headers', async () => {
    const app = new Hono()
      .use(bearerAuth({ token: 'secret' }))
      .get('/', (c) => c.text('ok'))
      .onError(onError)

    const res = await app.request('/')

    expect(res.status).toBe(401)
    expect(res.headers.get('WWW-Authenticate')).toBe('Bearer realm=""')
    expect(res.headers.get('Content-Type')).toBe('application/json')
    expect(await res.json()).toEqual({ error: { message: 'Request failed' } })
  })

  it('drops the content length of the replaced response', async () => {
    const res = await respondTo(
      new HTTPException(403, {
        res: new Response('Forbidden', { headers: { 'Content-Length': '9' } }),
      }),
    )

    expect(res.headers.get('Content-Length')).toBeNull()
  })

  it('does not send the cause of a 400', async () => {
    const res = await respondTo(
      new HTTPException(400, { message: 'Bad', cause: { internal: 'detail' } }),
    )

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: { message: 'Bad' } })
  })

  // Hono's jwt middleware puts the rejected token in its cause
  it('does not log the cause of other 4xx errors', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    await respondTo(new HTTPException(401, { cause: new Error('token') }))

    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })

  it('sends the issues of a validation error', async () => {
    const app = new Hono()
      .get('/', zValidator('query', z.object({ id: z.string() })), (c) =>
        c.text('ok'),
      )
      .onError(onError)

    const res = await app.request('/')

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: {
        message: 'Invalid request',
        issues: {
          errors: [],
          properties: { id: { errors: [expect.any(String)] } },
        },
      },
    })
  })

  const queryError = new DrizzleQueryError(
    'insert into "tenants" values (?)',
    ['Jane Private'],
    new Error('D1_ERROR: no such table: tenants'),
  )

  it.each([
    ['thrown directly', queryError],
    ['as the cause of a 500', new HTTPException(500, { cause: queryError })],
  ])('logs a failed query without its values: %s', async (_, err) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await respondTo(err)

    expect(res.status).toBe(500)
    expect(log).toHaveBeenCalledExactlyOnceWith(
      'Failed query:',
      queryError.query,
      queryError.cause,
    )
  })
})
