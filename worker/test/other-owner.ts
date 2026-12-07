import { expect } from 'vitest'

type Call = () => Promise<{ status: number; json(): Promise<unknown> }>

export async function expectOtherOwner(opts: {
  d1: D1Database
  groupId: string
  call: Call
  listOmits?: string
  stored?: () => Promise<unknown>
}) {
  await opts.d1
    .prepare("UPDATE groups SET ownerId = 'OTHER' WHERE id = ?")
    .bind(opts.groupId)
    .run()

  const before = opts.stored ? await opts.stored() : undefined
  const res = await opts.call()

  if (opts.listOmits === undefined) {
    expect(res.status).toBe(404)
  } else {
    expect(res.status).toBe(200)
    expect(await res.json()).not.toContainEqual(
      expect.objectContaining({ id: opts.listOmits }),
    )
  }

  if (opts.stored) expect(await opts.stored()).toEqual(before)
}
