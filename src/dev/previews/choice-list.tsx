import { useState } from 'react'
import ChoiceList from '../../components/ui/choice-list'
import Variant from '../variant'

const payOff = [
  {
    value: 'rent',
    label: 'Pay off rent first',
    note: 'Then late fees, then other charges',
  },
  {
    value: 'oldest',
    label: 'Pay off the oldest first',
    note: 'Whatever was charged earliest',
  },
]

const groups = [
  { value: 'maple', label: 'Maple Court' },
  { value: 'harbor', label: 'Harbor Row' },
  { value: 'birch', label: 'Birch Row' },
]

const long = [
  {
    value: 'schoolhouse',
    label: 'The Old Schoolhouse Apartments on Wintergreen Boulevard',
    note: 'A note that explains the choice in more words than fit on one line of a phone screen',
  },
  {
    value: 'unbroken',
    label: 'Wintergreenboulevardschoolhouseapartments',
    note: 'One long word',
  },
]

type ExampleProps = {
  name: string
  options: { value: string; label: string; note?: string }[]
  disabled?: boolean
}

function Example({ name, options, disabled }: ExampleProps) {
  const [value, setValue] = useState(options[0].value)

  return (
    <Variant name={name}>
      <ChoiceList
        label={name}
        value={value}
        onValueChange={setValue}
        options={options}
        disabled={disabled}
      />
    </Variant>
  )
}

export default function ChoiceListPreview() {
  return (
    <>
      <Example name="With notes" options={payOff} />
      <Example name="Disabled" options={payOff} disabled />
      <Example name="Without notes" options={groups} />
      <Example name="Long text" options={long} />
    </>
  )
}
