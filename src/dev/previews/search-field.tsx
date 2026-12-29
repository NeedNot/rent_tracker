import { useState } from 'react'
import SearchField from '../../components/ui/search-field'
import Variant from '../variant'

type ExampleProps = {
  name: string
  placeholder?: string
  initial?: string
  disabled?: boolean
}

function Example({
  name,
  placeholder = 'Unit or tenant',
  initial = '',
  disabled,
}: ExampleProps) {
  const [value, setValue] = useState(initial)

  return (
    <Variant name={name}>
      <SearchField
        value={value}
        onValueChange={setValue}
        placeholder={placeholder}
        disabled={disabled}
      />
    </Variant>
  )
}

export default function SearchFieldPreview() {
  return (
    <>
      <Example name="Empty" />
      <Example name="Typing" initial="3B" />
      <Example name="Disabled" disabled />
      <Example name="Groups" placeholder="Search groups" />
      <Example name="Disabled with text" initial="3B" disabled />
      <Example
        name="Long text"
        initial="The apartment above the bakery on North Sycamore Avenue"
      />
    </>
  )
}
