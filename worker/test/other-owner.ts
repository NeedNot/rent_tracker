import { expect } from 'vitest'
import { jordan } from '../../shared/dev-accounts.ts'

type Call = () => Promise<{ status: number; json(): Promise<unknown> }>

export async function expectOtherOwner(opts: {
  d1: D1Database
  groupId: string
  call: Call
  listOmits?: string
  stored?: () => Promise<unknown>
}) {
  // you keep a group and tenant of your own, so a check that only asks "owns any" fails
  await opts.d1.batch([
    opts.d1
      .prepare(
        "INSERT INTO groups (id, ownerId, name, settings, defaultRules) SELECT 'grp_stillOwned00', ownerId, name, settings, defaultRules FROM groups WHERE id = ?",
      )
      .bind(opts.groupId),
    opts.d1.prepare(
      "INSERT INTO tenants (id, groupId, name, rules) SELECT 'ten_stillOwned00', id, 'Own', defaultRules FROM groups WHERE id = 'grp_stillOwned00'",
    ),
    opts.d1
      .prepare('UPDATE groups SET ownerId = ? WHERE id = ?')
      .bind(jordan.id, opts.groupId),
  ])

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
