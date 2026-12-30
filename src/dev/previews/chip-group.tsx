import { useState } from 'react'
import ChipGroup from '../../components/ui/chip-group'
import Variant from '../variant'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'behind', label: 'Behind' },
  { value: 'paid', label: 'Paid up' },
]

const counted = [
  { value: 'all', label: 'All', count: 7 },
  { value: 'behind', label: 'Behind', count: 3 },
  { value: 'paid', label: 'Paid', count: 4 },
]

const largeCounts = [
  { value: 'all', label: 'All', count: 248 },
  { value: 'behind', label: 'Behind', count: 103 },
  { value: 'paid', label: 'Paid', count: 145 },
]

const many = [
  ...filters,
  { value: 'ahead', label: 'Paid ahead' },
  { value: 'late', label: 'Late fees not yet charged' },
  { value: 'ended', label: 'Lease ending soon' },
]

const long = [
  {
    value: 'long',
    label:
      'A single label so long that it cannot fit on one line of a phone screen',
  },
  {
    value: 'long-count',
    label:
      'A single label so long that it cannot fit on one line, with its count',
    count: 103,
  },
  { value: 'short', label: 'All' },
]

type ExampleProps = {
  name: string
  options: { value: string; label: string; count?: number }[]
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
      <Example name="Counts" options={counted} />
      <Example name="Counts, disabled" options={counted} disabled />
      <Example name="Three-digit counts" options={largeCounts} />
      <Example name="Wraps" options={many} />
      <Example name="Long label" options={long} />
    </>
  )
}
