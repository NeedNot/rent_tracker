const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
})

const amount = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// 1140000 -> "$11,400", 155050 -> "$1,550.50", -95000 -> "−$950"
export const formatCents = (cents: number) =>
  usd.format(cents / 100).replace('-', '−')

// 100000 -> "1,000.00", for fields that show the $ separately
export const formatCentsAmount = (cents: number) => amount.format(cents / 100)

// running balance in words: positive is owed, negative is credit
export const formatBalance = (cents: number) => {
  if (cents > 0) return `Owes ${formatCents(cents)}`
  if (cents < 0) return `Credit ${formatCents(-cents)}`
  return 'Settled'
}
