import { useState } from 'react'
import ChipGroup from '../../components/ui/chip-group'
import Variant from '../variant'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'behind', label: 'Behind' },
  { value: 'paid', label: 'Paid up' },
  { value: 'vacant', label: 'Vacant' },
]

const many = [
  ...filters,
  { value: 'ahead', label: 'Paid ahead' },
  { value: 'late', label: 'Late fees not yet charged' },
  { value: 'ended', label: 'Lease ending soon' },
]

const long = [
  { value: 'short', label: 'All' },
  {
    value: 'long',
    label:
      'A single label so long that it cannot fit on one line of a phone screen',
  },
]

type ExampleProps = {
  name: string
  options: { value: string; label: string }[]
  disabled?: boolean
}

function Example({ name, options, disabled }: ExampleProps) {
  const [value, setValue] = useState(options[0].value)

  return (
    <Variant name={name}>
      <ChipGroup
        label={name}
        value={value}
        onValueChange={setValue}
        options={options}
        disabled={disabled}
      />
    </Variant>
  )
}

export default function ChipGroupPreview() {
  return (
    <>
      <Example name="Filters" options={filters} />
      <Example name="Disabled" options={filters} disabled />
      <Example name="Wraps" options={many} />
      <Example name="Long label" options={long} />
    </>
  )
}
