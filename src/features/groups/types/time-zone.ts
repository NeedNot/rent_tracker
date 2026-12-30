export type TimeZoneOption = { value: string; label: string }

const common: TimeZoneOption[] = [
  { value: 'America/New_York', label: 'New York, Eastern Time' },
  { value: 'America/Chicago', label: 'Chicago, Central Time' },
  { value: 'America/Denver', label: 'Denver, Mountain Time' },
  { value: 'America/Phoenix', label: 'Phoenix, Mountain Time' },
  { value: 'America/Los_Angeles', label: 'Los Angeles, Pacific Time' },
  { value: 'America/Anchorage', label: 'Anchorage, Alaska Time' },
  { value: 'Pacific/Honolulu', label: 'Honolulu, Hawaii Time' },
]

// "America/Detroit" -> "Detroit, Eastern Time"
const describe = (timeZone: string) => {
  const city = timeZone.split('/').at(-1)!.replaceAll('_', ' ')
  const name = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longGeneric',
  })
    .formatToParts()
    .find(({ type }) => type === 'timeZoneName')?.value
  return name ? `${city}, ${name}` : city
}

export const localTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone

// the common US ones, after the user's own if it isn't among them
export const timeZoneOptions = (local: string): TimeZoneOption[] =>
  common.some(({ value }) => value === local)
    ? common
    : [{ value: local, label: describe(local) }, ...common]
