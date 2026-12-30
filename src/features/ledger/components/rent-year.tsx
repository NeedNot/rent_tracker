import { ToggleGroup } from '@base-ui/react/toggle-group'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import Button from '../../../components/ui/button'
import MonthCell, { type MonthCellProps } from './month-cell'

type RentYearProps = {
  year: number
  summary?: string
  months: Omit<MonthCellProps, 'selected'>[]
  value: string
  onValueChange: (month: string) => void
  onYearChange: (year: number) => void
  hasPrevious: boolean
  hasNext: boolean
}

export default function RentYear({
  year,
  summary,
  months,
  value,
  onValueChange,
  onYearChange,
  hasPrevious,
  hasNext,
}: RentYearProps) {
  return (
    <div>
      <div className="flex min-h-13 items-center gap-2.5">
        {/* the margins leave the 24px icon's room in the layout, not the 44px press area's */}
        <Button
          variant="icon"
          aria-label={`Show ${year - 1}`}
          disabled={!hasPrevious}
          focusableWhenDisabled
          onClick={() => onYearChange(year - 1)}
          className="-mx-2.5 focus-visible:shadow-none focus-visible:-outline-offset-2"
        >
          <CaretLeftIcon aria-hidden weight="bold" />
        </Button>
        <h2 aria-live="polite" className="type-title-sm whitespace-nowrap">
          Rent in {year}
        </h2>
        <Button
          variant="icon"
          aria-label={`Show ${year + 1}`}
          disabled={!hasNext}
          focusableWhenDisabled
          onClick={() => onYearChange(year + 1)}
          className="-mx-2.5 focus-visible:shadow-none focus-visible:-outline-offset-2"
        >
          <CaretRightIcon aria-hidden weight="bold" />
        </Button>
        {summary && (
          <p className="type-caption text-secondary ml-auto min-w-0 text-right text-balance">
            {summary}
          </p>
        )}
      </div>
      <ToggleGroup<string>
        aria-label={`Rent in ${year}`}
        value={[value]}
        onValueChange={([next]) => {
          // pressing the selected month reports nothing pressed; one stays on
          if (next !== undefined) onValueChange(next)
        }}
        // the gray shows through the 1px gaps as the lines between cells
        className="border-strong grid grid-cols-4 gap-px border-t-2 bg-(--border-color-subtle) pb-px"
      >
        {months.map((month) => (
          <MonthCell
            key={month.month}
            {...month}
            selected={month.month === value}
          />
        ))}
      </ToggleGroup>
    </div>
  )
}
