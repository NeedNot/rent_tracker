import { expect, it } from 'vitest'
import { timeZoneOptions } from './time-zone'

it('lists the common time zones once', () => {
  const values = timeZoneOptions('America/Chicago').map(({ value }) => value)
  expect(values.filter((value) => value === 'America/Chicago')).toHaveLength(1)
})

it('puts a local time zone that is not in the list first', () => {
  expect(timeZoneOptions('America/Detroit')[0]).toEqual({
    value: 'America/Detroit',
    label: 'Detroit, Eastern Time',
  })
})
