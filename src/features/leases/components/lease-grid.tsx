import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import {
  FIRST_YEAR,
  firstAddMonth,
  leasesAround,
  yearOf,
  type GridLease,
} from '../types/lease-grid'
import { showMonths, showNearest } from '../utils/lease-grid-scroll'
import LeaseGridYear from './lease-grid-year'

type LeaseGridProps = {
  // oldest first, never overlapping
  leases: GridLease[]
  // a lease's key
  selected: number | null
  // "2026-12", marked "Now"
  thisMonth: string
  onSelect: (key: number) => void
  // an empty month was pressed
  onAdd: (month: string) => void
}

const MORE_YEARS = 10
// one array, so that these years don't render again
const NO_LEASES: GridLease[] = []

export default function LeaseGrid({
  leases,
  selected,
  thisMonth,
  onSelect,
  onAdd,
}: LeaseGridProps) {
  const grid = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const shown = useRef<{ selected: number | null; start?: string }>(null)
  const [extraYears, setExtraYears] = useState(MORE_YEARS)

  const start = leases.find(({ key }) => key === selected)?.firstMonth
  const lastYear =
    Math.max(...[thisMonth, ...leases.map((l) => l.firstMonth)].map(yearOf)) +
    extraYears
  const addMonth = firstAddMonth(leases, thisMonth)

  useLayoutEffect(() => {
    if (!grid.current) return
    const before = shown.current
    shown.current = { selected, start }
    if (!before) return showMonths(grid.current, thisMonth, start)
    if (before.selected === selected && before.start === start) return
    const pieces = [
      ...grid.current.querySelectorAll(`[data-lease="${selected}"]`),
    ]
    showNearest(
      grid.current,
      before.selected === selected ? pieces.slice(0, 1) : pieces,
    )
  }, [selected, start, thisMonth])

  useEffect(() => {
    if (!end.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setExtraYears((years) => years + MORE_YEARS)
      },
      { root: grid.current, rootMargin: '600px' },
    )
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [])

  // one handler here, so that the years don't need new functions on every render
  const press = ({ target }: MouseEvent) => {
    if (!(target instanceof HTMLElement)) return
    const { lease, month } = target.dataset
    if (lease) onSelect(Number(lease))
    else if (month) onAdd(month)
  }

  return (
    <div
      ref={grid}
      role="group"
      aria-label="Leases"
      onClick={press}
      className="relative h-full overflow-y-auto overscroll-contain px-4 motion-safe:scroll-smooth"
    >
      <div className="flex flex-col gap-2.5 pt-2.5">
        {Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => {
          const year = FIRST_YEAR + i
          const around = leasesAround(leases, year)
          return (
            <LeaseGridYear
              key={year}
              year={year}
              leases={around.length ? around : NO_LEASES}
              selected={around.length ? selected : null}
              thisMonth={thisMonth}
              addMonth={yearOf(addMonth) === year ? addMonth : null}
            />
          )
        })}
      </div>
      <div ref={end} />
    </div>
  )
}
