// STUB: see UI_STUBS.md
import type { PaymentMethod as SavedMethod } from '../../../../worker/db/schema'
import type { PaymentMethod } from '../types/payment-method'

// The API has no Venmo and no credit yet, so both are saved as Other with a note that starts with
// what they are: "Venmo: First half", "Credit for 2026-12: Dana left on Dec 20".
const withPrefix = (prefix: string, note: string | null) =>
  note ? `${prefix}: ${note}` : prefix

export const withSavedMethod = <
  T extends {
    method: PaymentMethod
    note: string | null
    // the month a credit is for
    forMonth: string | null
  },
>({
  method,
  note,
  forMonth,
  ...payment
}: T) => {
  if (method === 'venmo')
    return {
      ...payment,
      method: 'other' as const,
      note: withPrefix('Venmo', note),
    }
  if (method === 'credit')
    return {
      ...payment,
      method: 'other' as const,
      note: withPrefix(`Credit for ${forMonth}`, note),
    }
  return { ...payment, method, note }
}

type Saved = { method: SavedMethod | null; note: string | null; month: string }
type Shown = Omit<Saved, 'method'> & { method: PaymentMethod | null }

// a credit's month becomes the month it is for
export const withShownMethod = <T extends Saved>(
  entry: T,
): Omit<T, keyof Shown> & Shown => {
  if (entry.method !== 'other' || !entry.note) return entry
  const venmo = /^Venmo(?:: ([\s\S]+))?$/.exec(entry.note)
  if (venmo) return { ...entry, method: 'venmo', note: venmo[1] ?? null }
  const credit = /^Credit for (\d{4}-\d{2})(?:: ([\s\S]+))?$/.exec(entry.note)
  if (credit)
    return {
      ...entry,
      method: 'credit',
      month: credit[1]!,
      note: credit[2] ?? null,
    }
  return entry
}
