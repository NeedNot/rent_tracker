import type { PaidCharge } from '../../ledger/types/rent-history'
import { chargeName } from '../../tenants/types/balance'

// where the money of a payment went, and what is left of it
export const paymentParts = (
  amountCents: number,
  charges: PaidCharge[],
  today: string,
) => {
  const spentCents = charges.reduce((sum, c) => sum + c.amountCents, 0)
  const parts = charges.map((charge) => ({
    label: chargeName(charge, charges, today),
    amountCents: charge.amountCents,
  }))
  return spentCents < amountCents
    ? [
        ...parts,
        {
          label: 'Credit, not used yet',
          amountCents: amountCents - spentCents,
        },
      ]
    : parts
}
