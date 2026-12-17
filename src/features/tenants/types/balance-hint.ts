import { formatCents } from '../../../utils/currency'

export const balanceHint = (tenantName: string, balanceCents: number) => {
  if (balanceCents > 0)
    return `After this, ${tenantName} owes ${formatCents(balanceCents)}.`
  if (balanceCents < 0)
    return `After this, ${tenantName} has ${formatCents(-balanceCents)} in credit.`
  return `After this, ${tenantName} is paid up.`
}
