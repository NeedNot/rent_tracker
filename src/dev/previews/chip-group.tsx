import { useState, type ComponentProps } from 'react'
import ChipGroup from '../../components/ui/chip-group'
import { paymentMethods } from '../../features/payments/types/payment-method'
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

const methods = [
  { value: 'zelle', label: 'Zelle' },
  { value: 'cash', label: 'Cash' },
  { value: 'check', label: 'Check' },
  { value: 'venmo', label: 'Venmo' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'other', label: 'Other' },
]

const months = [
  { value: '2026-08', label: 'Aug' },
  ...'Dec Nov Oct Sep Aug Jul Jun May Apr Mar Feb'
    .split(' ')
    .map((label) => ({ value: `2025 ${label}`, label, note: '2025' })),
]

type ExampleProps = {
  name: string
  options: { value: string; label: string; note?: string; count?: number }[]
  disabled?: boolean
  columns?: ComponentProps<typeof ChipGroup>['columns']
}

function Example({ name, options, disabled, columns }: ExampleProps) {
  const [value, setValue] = useState(options[0].value)

  return (
    <Variant name={name}>
      <ChipGroup
        label={name}
        value={value}
        onValueChange={setValue}
        options={options}
        disabled={disabled}
        columns={columns}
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
      <Example name="Two columns" options={methods.slice(0, 2)} columns={2} />
      <Example name="Three columns" options={methods} columns={3} />
      <Example name="Four, then three" options={paymentMethods} columns="4+3" />
      <Example name="Notes" options={months.slice(0, 4)} columns={4} />
      <Example name="Notes, six columns" options={months} columns={6} />
      <Example name="Notes, disabled" options={months} columns={6} disabled />
      <Example name="Long label" options={long} />
    </>
  )
}
