import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ana, casey, jordan, sam } from '../../shared/dev-accounts.ts'
import { setupApi } from '../test/client.ts'
import { createDb } from './index.ts'
import { seed } from './seed.ts'

const { apiAs, d1 } = await setupApi()

const startOn = async (date: string) => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${date}T18:00:00Z`) })
  await seed(createDb(d1), date)
}

// the sample brings its own
beforeEach(async () => {
  await d1.prepare('DELETE FROM accounts').run()
})
afterEach(() => {
  vi.useRealTimers()
})

it('gives everyone their own groups', async () => {
  await startOn('2026-12-21')

  const groupsOf = async ({ id }: { id: string }) => {
    const res = await apiAs(id).groups.$get()
    return (await res.json()).map(({ name }) => name)
  }

  expect(await groupsOf(sam)).toEqual([
    'Maple Court',
    'Harbor Row',
    '1st Street Duplex',
    'Alder House',
    'Pine Garages',
  ])
  expect(await groupsOf(ana)).toEqual([
    'Maple Court',
    '1st Street Duplex',
    'Oak Lane Triplex',
  ])
  expect(await groupsOf(jordan)).toEqual([
    'Maple Court',
    '1st Street Duplex',
    'Birch Row',
  ])
  expect(await groupsOf(casey)).toEqual([])
})

it.each(['2026-12-21', '2027-01-01', '2027-03-06', '2027-03-07', '2028-02-29'])(
  'has someone late and nothing from the future on %s',
  async (date) => {
    await startOn(date)

    const marcus = await apiAs(sam.id).ledger.$get({
      query: { tenantId: 'ten_MarcusWebb00' },
    })
    const { results } = await d1
      .prepare(
        'SELECT paidOn AS day FROM payments WHERE paidOn > ?1 UNION SELECT chargedOn FROM charges WHERE chargedOn > ?1',
      )
      .bind(date)
      .all()

    expect((await marcus.json()).summary.isLate).toBe(true)
    expect(results).toEqual([])
  },
)
