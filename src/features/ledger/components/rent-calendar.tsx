import { useState } from 'react'
import Button from '../../../components/ui/button'
import { formatMonth } from '../../../utils/date'
import {
  calendarYear,
  firstMonthToShow,
  monthStory,
  monthToShowIn,
  yearSummary,
  type RentMonth,
} from '../types/rent-month'
import RentYear from './rent-year'

type RentCalendarProps = {
  rentMonths: RentMonth[]
  today: string
  onShowPayments: (month: string) => void
}

export default function RentCalendar({
  rentMonths,
  today,
  onShowPayments,
}: RentCalendarProps) {
  const [chosen, setChosen] = useState<string>()
  const month = chosen ?? firstMonthToShow(rentMonths, today)
  const year = Number(month.slice(0, 4))
  const years = rentMonths.map((rent) => Number(rent.month.slice(0, 4)))
  const rent = rentMonths.find((r) => r.month === month)
  const isPartPaid =
    rent && rent.paidCents > 0 && rent.paidCents < rent.rentCents

  return (
    <section className="flex flex-col gap-3">
      <RentYear
        year={year}
        summary={yearSummary(year, rentMonths, today)}
        months={calendarYear(year, rentMonths, today)}
        value={month}
        onValueChange={setChosen}
        onYearChange={(next) =>
          setChosen(monthToShowIn(next, rentMonths, today))
        }
        hasPrevious={years.some((y) => y < year)}
        hasNext={years.some((y) => y > year)}
      />
      <p aria-live="polite" className="text-pretty">
        <strong className="type-body-strong">{formatMonth(month)}.</strong>{' '}
        {monthStory(rent, today)}{' '}
        {(isPartPaid || rent?.lateFee) && (
          <Button variant="inline-link" onClick={() => onShowPayments(month)}>
            See how it was paid
          </Button>
        )}
      </p>
    </section>
  )
}
