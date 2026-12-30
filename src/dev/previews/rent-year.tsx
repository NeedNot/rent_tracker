import { useState } from 'react'
import type { MonthCellProps } from '../../features/ledger/components/month-cell'
import RentYear from '../../features/ledger/components/rent-year'
import Variant from '../variant'

type Sample = [MonthCellProps['status'], string, MonthCellProps['fee']?]

const paid: Sample[] = [
  ['paid', 'Jan 2'],
  ['paid', 'Feb 1'],
  ['paid', 'Mar 3'],
  ['paidLate', 'Late 9th', 'paid'],
  ['paid', 'May 1'],
  ['paid', 'Jun 2'],
  ['paid', 'Jul 1'],
  ['paidLate', 'Late 12th', 'waived'],
  ['paid', 'Sep 1'],
  ['paid', 'Oct 2'],
  ['paid', 'Nov 4'],
  ['partPaid', 'Part', 'due'],
]

const ahead: Sample[] = [
  ['paidAhead', 'Ahead'],
  ['partPaid', 'Part'],
  ...Array<Sample>(10).fill(['upcoming', 'Due 1st']),
]

const mixed: Sample[] = [
  ...Array<Sample>(8).fill(['noRent', 'No rent']),
  ['late', 'Late', 'due'],
  ['due', 'Due 1st'],
  ['upcoming', 'Due 1st'],
  ['upcoming', 'Due 1st'],
]

function Example({
  start,
  samples,
  selected,
  summary,
}: {
  start: number
  samples: Sample[]
  selected: number
  summary?: string
}) {
  const [year, setYear] = useState(start)
  const [index, setIndex] = useState(selected)
  const months = samples.map(([status, caption, fee = null], i) => ({
    month: `${year}-${String(i + 1).padStart(2, '0')}`,
    status,
    caption,
    fee,
  }))
  return (
    <RentYear
      year={year}
      summary={summary}
      months={months}
      value={months[index].month}
      onValueChange={(month) => setIndex(Number(month.slice(5)) - 1)}
      onYearChange={setYear}
      hasPrevious={year > start - 1}
      hasNext={year < start}
    />
  )
}

export default function RentYearPreview() {
  return (
    <>
      <Variant name="Tenant">
        <Example
          start={2026}
          samples={paid}
          selected={11}
          summary="9 of 12 on time"
        />
      </Variant>
      <Variant name="Paid ahead">
        <Example
          start={2027}
          samples={ahead}
          selected={0}
          summary="2 paid ahead"
        />
      </Variant>
      <Variant name="No rent, late, no summary">
        <Example start={2026} samples={mixed} selected={8} />
      </Variant>
    </>
  )
}
