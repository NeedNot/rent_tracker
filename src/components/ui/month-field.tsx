import { CalendarBlankIcon } from '@phosphor-icons/react'
import { monthsBetween, formatShortMonthYear } from '../../utils/date'
import Picker, { type PickerProps } from './picker'

type MonthFieldProps = Omit<PickerProps<string>, 'options' | 'icon'> & {
  /** The first and last month to choose from: "2027-01". */
  min: string
  max: string
}

// A list, because not every browser has a month field of its own.
export default function MonthField({
  value,
  min,
  max,
  ...picker
}: MonthFieldProps) {
  // a month saved earlier can lie outside the range
  const first = value && value < min ? value : min
  const last = value && value > max ? value : max

  return (
    <Picker
      {...picker}
      value={value}
      options={monthsBetween(first, last).map((month) => ({
        value: month,
        label: formatShortMonthYear(month),
        group: month.slice(0, 4),
      }))}
      icon={CalendarBlankIcon}
    />
  )
}
