import { expect, it } from 'vitest'
import { accountCookie, jordan } from '../../../shared/dev-accounts.ts'
import { setupApi } from '../../test/client.ts'
import { createTenant } from '../../test/fixtures.ts'

const { api, apiAs } = await setupApi()

it('is Sam without a cookie, and whoever the cookie names with one', async () => {
  const { groupId: samsGroup } = await createTenant(api)
  const { groupId: jordansGroup } = await createTenant(apiAs(jordan.id))
  const groupsSeen = async (headers = {}) => {
    const res = await api.groups.$get(undefined, { headers })
    return (await res.json()).map((group) => group.id)
  }

  expect(await groupsSeen()).toEqual([samsGroup])
  expect(await groupsSeen({ Cookie: `${accountCookie}=${jordan.id}` })).toEqual(
    [jordansGroup],
  )
})
