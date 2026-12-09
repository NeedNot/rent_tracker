// the calendar date (YYYY-MM-DD) in timeZone right now; en-CA formats dates that way
export const today = (timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())
