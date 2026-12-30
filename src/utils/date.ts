const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const monthDay = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const longMonth = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  timeZone: 'UTC',
})

const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

const shortMonthYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatDate = (date: string) => shortDate.format(new Date(date))

// "2026-12-01" -> "Dec 1"
export const formatMonthDay = (date: string) => monthDay.format(new Date(date))

// "Dec 1", or "Dec 1, 2025" when that isn't this year
export const formatDay = (date: string, today: string) =>
  date.slice(0, 4) === today.slice(0, 4)
    ? formatMonthDay(date)
    : formatDate(date)

// "2026-12" -> "December"
export const formatMonth = (month: string) =>
  longMonth.format(new Date(`${month}-01`))

// "2026-12" -> "December 2026"
export const formatMonthYear = (month: string) =>
  monthYear.format(new Date(`${month}-01`))

// "December", or "December 2025" when that isn't this year
export const formatMonthName = (month: string, today: string) =>
  month.slice(0, 4) === today.slice(0, 4)
    ? formatMonth(month)
    : formatMonthYear(month)

// "2026-12" -> "Dec 2026"
export const formatShortMonthYear = (month: string) =>
  shortMonthYear.format(new Date(`${month}-01`))

export const addDays = (date: string, days: number) => {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

// "2026-12", 1 -> "2027-01"
export const addMonths = (month: string, count: number) => {
  const result = new Date(`${month}-01`)
  result.setUTCMonth(result.getUTCMonth() + count)
  return result.toISOString().slice(0, 7)
}

// "2026-12", "2027-02" -> ["2026-12", "2027-01", "2027-02"]
export const monthsBetween = (first: string, last: string) => {
  const months: string[] = []
  for (let month = first; month <= last; month = addMonths(month, 1))
    months.push(month)
  return months
}

// the date where the user is, "2026-12-29"
export const localToday = () => new Date().toLocaleDateString('en-CA')

export const daysBetween = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000)

// how far date is from start to end, clamped to 0..1
export const progressBetween = (start: string, end: string, date: string) => {
  const span = Date.parse(end) - Date.parse(start)
  if (span <= 0) return date >= end ? 1 : 0
  const elapsed = (Date.parse(date) - Date.parse(start)) / span
  return Math.min(Math.max(elapsed, 0), 1)
}

// "2026-12-17", 3 -> ["2026-12", "2026-11", "2026-10"]
export const recentMonths = (date: string, count: number) => {
  const start = new Date(`${date.slice(0, 7)}-01`)
  return Array.from({ length: count }, (_, i) => {
    const month = new Date(start)
    month.setUTCMonth(start.getUTCMonth() - i)
    return month.toISOString().slice(0, 7)
  })
}
