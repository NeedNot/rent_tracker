import { ToggleGroup } from '@base-ui/react/toggle-group'
import MonthCell, {
  type MonthCellProps,
} from '../../features/ledger/components/month-cell'
import { cn } from '../../lib/utils'
import Variant from '../variant'

const STATUSES: MonthCellProps['status'][] = [
  'paid',
  'paidLate',
  'partPaid',
  'late',
  'due',
  'paidAhead',
  'upcoming',
  'noRent',
]

function Cells({
  cells,
  className = 'grid-cols-4',
}: {
  cells: Omit<MonthCellProps, 'selected'>[]
  className?: string
}) {
  return (
    <ToggleGroup<string>
      value={['2026-02']}
      className={cn('grid gap-px bg-(--border-color-subtle) py-px', className)}
    >
      {cells.map((cell) => (
        <MonthCell
          key={cell.month}
          {...cell}
          selected={cell.month === '2026-02'}
        />
      ))}
    </ToggleGroup>
  )
}

export default function MonthCellPreview() {
  return (
    <>
      {STATUSES.map((status) => (
        <Variant key={status} name={`${status}: each fee, then selected`}>
          {(['due', 'paid', 'waived', null] as const).map((fee) => (
            <div key={String(fee)} className="grid grid-cols-2 gap-2">
              {['2026-01', '2026-02'].map((month) => (
                <Cells
                  key={month}
                  // the design's cell width
                  className="w-22.25 grid-cols-1"
                  cells={[{ month, status, fee, caption: 'Jan 2' }]}
                />
              ))}
            </div>
          ))}
        </Variant>
      ))}
      <Variant name="Longest captions">
        <Cells
          cells={[
            {
              month: '2026-01',
              status: 'paidLate',
              caption: 'Late 12th',
              fee: 'waived',
            },
            {
              month: '2026-02',
              status: 'paidLate',
              caption: 'Late 22nd',
              fee: 'due',
            },
            {
              month: '2026-03',
              status: 'upcoming',
              caption: 'Due 31st',
              fee: null,
            },
            {
              month: '2026-04',
              status: 'noRent',
              caption: 'No rent',
              fee: null,
            },
          ]}
        />
      </Variant>
    </>
  )
}
