import type { ComponentProps } from 'react'
import LedgerRow from '../../features/ledger/components/ledger-row'
import Variant from '../variant'

const row = (props: Partial<ComponentProps<typeof LedgerRow>>) => (
  <LedgerRow
    kind="charge"
    date="2026-12-05"
    today="2026-12-21"
    entry="Zelle payment"
    note="Logged twice, Dec 8"
    amountCents={95000}
    balanceCents={60000}
    onClick={() => {}}
    {...props}
  />
)

export default function LedgerRowPreview() {
  return (
    <>
      <Variant name="Charge">{row({})}</Variant>
      <Variant name="Payment">{row({ kind: 'payment' })}</Variant>
      <Variant name="Cancelled">{row({ cancelled: true })}</Variant>
      <Variant name="In doubt">
        {row({ entry: 'Late fee', note: 'May not apply', inDoubt: true })}
      </Variant>
      <Variant name="Can’t be pressed">{row({ onClick: undefined })}</Variant>
      <Variant name="No note">
        {row({ kind: 'payment', note: undefined })}
      </Variant>
      <Variant name="No balance">{row({ balanceCents: undefined })}</Variant>
      <Variant name="Credit, earlier year">
        {row({
          kind: 'payment',
          date: '2025-09-30',
          note: undefined,
          balanceCents: -190000,
        })}
      </Variant>
      <Variant name="Long entry and note">
        {row({
          entry: 'Replacement of the broken kitchen window and screen',
          note: 'Agreed by phone, to be paid with January rent, by Ana',
        })}
      </Variant>
      <Variant name="Large amounts">
        <div>
          {row({
            kind: 'payment',
            entry: 'September rent',
            note: undefined,
            amountCents: 12649050,
            balanceCents: -12649050,
          })}
          {row({
            kind: 'payment',
            cancelled: true,
            date: '2025-12-05',
            note: 'Bounced',
            amountCents: 12649050,
          })}
        </div>
      </Variant>
      <Variant name="One unbroken word">
        {row({ entry: 'Ref-ZELLE000000123456789012345678901234567890' })}
      </Variant>
    </>
  )
}
