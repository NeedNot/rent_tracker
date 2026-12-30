import { formatCents } from '../../../utils/currency'
import { firstName } from '../../../utils/first-name'

// under the title of a sheet about money
export const balanceSubtitle = (tenantName: string, balanceCents: number) => {
  if (balanceCents > 0) return `${tenantName} owes ${formatCents(balanceCents)}`
  if (balanceCents < 0)
    return `${tenantName} has a ${formatCents(-balanceCents)} credit`
  return `${tenantName} owes nothing`
}

// after something was saved
export const balanceNow = (tenantName: string, balanceCents: number) =>
  balanceCents === 0
    ? `${firstName(tenantName)} is settled.`
    : `${balanceSubtitle(firstName(tenantName), balanceCents)}.`

// What saving does to the balance, in three parts because the amount is bold.
export type BalanceEffect = [before: string, amount: string, after: string]

const effect = (
  tenantName: string,
  balanceCents: number,
  end: string,
): BalanceEffect => {
  const name = firstName(tenantName)
  return balanceCents < 0
    ? [`${name} will have a `, formatCents(-balanceCents), ` credit${end}`]
    : [`${name} will owe `, formatCents(balanceCents), end]
}

export const newBalance = (
  tenantName: string,
  balanceCents: number,
): BalanceEffect => effect(tenantName, balanceCents, ' after this.')

// for a payment: a part of what is owed can stay
export const balanceLeft = (
  tenantName: string,
  balanceCents: number,
): BalanceEffect =>
  balanceCents > 0
    ? [
        `${firstName(tenantName)} will still owe `,
        formatCents(balanceCents),
        '.',
      ]
    : newBalance(tenantName, balanceCents)

// for a change to something that already counts
export const changedBalance = (
  tenantName: string,
  oldCents: number,
  newCents: number,
): BalanceEffect => {
  if (oldCents === newCents)
    return newCents > 0
      ? balanceLeft(tenantName, newCents)
      : effect(tenantName, newCents, ', as before.')
  const old = formatCents(Math.abs(oldCents))
  const wasOwed = oldCents >= 0
  if (newCents >= 0)
    return effect(
      tenantName,
      newCents,
      wasOwed ? `, not ${old}.` : `, not have a ${old} credit.`,
    )
  return effect(tenantName, newCents, `, not ${wasOwed ? `owe ${old}` : old}.`)
}
