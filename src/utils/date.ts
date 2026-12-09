const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatDate = (date: string) => shortDate.format(new Date(date))

// the phone's calendar date (YYYY-MM-DD); en-CA formats dates that way
export const today = () => new Intl.DateTimeFormat('en-CA').format(new Date())

export const addDays = (date: string, days: number) => {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}
