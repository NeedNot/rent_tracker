import { memo } from 'react'
import { monthsBetween } from '../../../utils/date'
import LeaseGridRow, { type LeaseGridRowProps } from './lease-grid-row'

type LeaseGridYearProps = Omit<LeaseGridRowProps, 'months'> & { year: number }

function LeaseGridYear({ year, ...props }: LeaseGridYearProps) {
  return (
    <div data-year={year} className="flex">
      <div aria-hidden className="type-caption-strong w-10 shrink-0 pt-1">
        {year}
      </div>
      <div className="flex min-w-0 grow flex-col gap-0.5">
        <LeaseGridRow
          months={monthsBetween(`${year}-01`, `${year}-06`)}
          {...props}
        />
        <LeaseGridRow
          months={monthsBetween(`${year}-07`, `${year}-12`)}
          {...props}
        />
      </div>
    </div>
  )
}

// every key typed in the form below the grid renders it again, and most years have no lease
export default memo(LeaseGridYear)
