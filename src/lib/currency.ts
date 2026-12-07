const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export const formatCents = (cents: number) => usd.format(cents / 100)

// Intentional type error, reverted in the next commit.
export const brokenCents: number = 'not a number'
