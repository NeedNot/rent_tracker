import { useState, type ComponentProps } from 'react'
import MonthField from '../../components/ui/month-field'
import Variant from '../variant'

type MonthProps = Omit<
  ComponentProps<typeof MonthField>,
  'label' | 'value' | 'onValueChange' | 'min' | 'max'
> & {
  min?: string
  max?: string
  initial?: string | null
}

function FirstMonth({ initial = '2027-01', ...field }: MonthProps) {
  const [month, setMonth] = useState(initial)
  return (
    <MonthField
      label="First month"
      value={month}
      onValueChange={setMonth}
      min="2016-12"
      max="2028-12"
      {...field}
    />
  )
}

export default function MonthFieldPreview() {
  return (
    <>
      <Variant name="Filled">
        <FirstMonth hint="Rent is charged from here on" />
      </Variant>
      <Variant name="Empty">
        <FirstMonth initial={null} placeholder="Choose a month" />
      </Variant>
      <Variant name="Error">
        <FirstMonth error="This month already has rent" />
      </Variant>
      <Variant name="Disabled">
        <FirstMonth disabled />
      </Variant>
      <Variant name="From November 2026 to March 2027">
        <FirstMonth min="2026-11" max="2027-03" />
      </Variant>
    </>
  )
}
