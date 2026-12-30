import { useState, type ComponentProps } from 'react'
import Field from '../../components/ui/field'
import Variant from '../variant'

type ExampleProps = Omit<
  ComponentProps<typeof Field>,
  'label' | 'value' | 'onValueChange'
> & {
  variant: string
  label?: string
  initial?: string
}

function Example({
  variant,
  label = 'Name',
  initial = '',
  ...field
}: ExampleProps) {
  const [value, setValue] = useState(initial)

  return (
    <Variant name={variant}>
      <Field label={label} value={value} onValueChange={setValue} {...field} />
    </Variant>
  )
}

export default function FieldPreview() {
  return (
    <>
      <Example
        variant="Filled"
        initial="Dana Whitfield"
        hint="Shown on the statement"
      />
      <Example
        variant="Empty"
        placeholder="Dana Whitfield"
        hint="Shown on the statement"
      />
      <Example
        variant="Error"
        initial="Dana Whitfield"
        hint="Shown on the statement"
        error="Another tenant has this name"
      />
      <Example
        variant="Disabled"
        initial="Dana Whitfield"
        hint="Shown on the statement"
        disabled
      />
      <Example
        variant="No hint, no placeholder"
        label="Address, optional"
        autoComplete="street-address"
        maxLength={200}
      />
      <Example variant="Error, empty" error="Enter a name" />
      <Example
        variant="Long text"
        label="What the tenant sees at the top of every statement you send them"
        initial="The apartment above the bakery on North Sycamore Avenue"
        hint="Use the name on the lease, or whatever you both call the place when you talk"
      />
    </>
  )
}
