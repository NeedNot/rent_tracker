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

// how far date is from start to end, clamped to 0..1
export const progressBetween = (start: string, end: string, date: string) => {
  const span = Date.parse(end) - Date.parse(start)
  if (span <= 0) return date >= end ? 1 : 0
  const elapsed = (Date.parse(date) - Date.parse(start)) / span
  return Math.min(Math.max(elapsed, 0), 1)
}
