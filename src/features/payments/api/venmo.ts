// STUB: see UI_STUBS.md
import type { PaymentMethod as SavedMethod } from '../../../../worker/db/schema'
import type { PaymentMethod } from '../types/payment-method'

type Saved = { method: SavedMethod | null; note: string | null }
type Shown = { method: PaymentMethod | null; note: string | null }

// The API has no Venmo yet, so it is saved as Other with a note that starts with Venmo.
export const withSavedMethod = <
  T extends { method: PaymentMethod; note: string | null },
>({
  method,
  note,
  ...payment
}: T) =>
  method === 'venmo'
    ? {
        ...payment,
        method: 'other' as const,
        note: note ? `Venmo: ${note}` : 'Venmo',
      }
    : { ...payment, method, note }

export const withShownMethod = <T extends Saved>(
  entry: T,
): Omit<T, keyof Shown> & Shown => {
  const venmo =
    entry.method === 'other' && entry.note?.match(/^Venmo(?:: ([\s\S]+))?$/)
  return venmo ? { ...entry, method: 'venmo', note: venmo[1] ?? null } : entry
}
