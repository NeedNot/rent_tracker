import { expect, it } from 'vitest'
import { timeZoneOptions } from './time-zone'

const values = timeZoneOptions('America/New_York').map(({ value }) => value)

// how far it is from UTC on every day of a year; throws if the name isn't valid
const yearOf = (timeZone: string) => {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longOffset',
  })
  return Array.from({ length: 365 }, (_, day) =>
    format.format(Date.UTC(2027, 0, 1 + day, 12)),
  ).join()
}

it('lists every time once, with names that work', () => {
  expect(new Set(values.map(yearOf)).size).toBe(values.length)
})

it('writes them by name', () => {
  expect(timeZoneOptions('America/New_York')).toContainEqual({
    value: 'America/Los_Angeles',
    label: 'America/Los_Angeles',
  })
})

it('adds the current time zone when it goes by another name', () => {
  expect(timeZoneOptions('America/Detroit')).toHaveLength(values.length + 1)
})
