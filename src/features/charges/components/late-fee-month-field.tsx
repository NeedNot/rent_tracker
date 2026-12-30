import ChipGroup from '../../../components/ui/chip-group'
import Picker from '../../../components/ui/picker'
import { formatMonthYear, formatShortMonthYear } from '../../../utils/date'

const LABEL = 'For which month?'
const HINT = 'Only months that were late and have no fee yet.'
const MOST_CHIPS = 12

// one row up to 6, two even rows up to 12
const columnsFor = (count: number) =>
  Math.max(4, count > 6 ? Math.ceil(count / 2) : count) as 4 | 5 | 6

type LateFeeMonthFieldProps = {
  // newest first
  months: string[]
  today: string
  value: string
  onValueChange: (month: string) => void
}

export default function LateFeeMonthField({
  months,
  today,
  value,
  onValueChange,
}: LateFeeMonthFieldProps) {
  if (months.length > MOST_CHIPS)
    return (
      <Picker
        label={LABEL}
        hint={HINT}
        value={value}
        onValueChange={onValueChange}
        options={months.map((month) => ({
          value: month,
          label: formatMonthYear(month),
          group: month.slice(0, 4),
        }))}
      />
    )

  return (
    <div className="type-caption text-secondary flex flex-col gap-2.5">
      <p aria-hidden>{LABEL}</p>
      <ChipGroup
        label={LABEL}
        columns={columnsFor(months.length)}
        options={months.map((month) => {
          const [name, year] = formatShortMonthYear(month).split(' ')
          return {
            value: month,
            label: name,
            note: year === today.slice(0, 4) ? undefined : year,
          }
        })}
        value={value}
        onValueChange={onValueChange}
      />
      <p>{HINT}</p>
    </div>
  )
}
