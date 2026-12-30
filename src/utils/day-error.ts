export const isInFuture = (day: string | null, today: string) =>
  day !== null && day > today

// for something that already happened: null is empty or half typed
export const dayError = (day: string | null, today: string) => {
  if (!day) return 'Enter a date'
  if (isInFuture(day, today))
    return 'This day hasn’t happened yet. Pick today or earlier.'
  // the API's limit
  if (day < '2000-01-01') return 'Enter a year from 2000 on'
  return undefined
}
