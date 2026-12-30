import { useState, type ComponentProps } from 'react'
import PercentField from '../../components/ui/percent-field'
import Variant from '../variant'

type ExampleProps = Omit<
  ComponentProps<typeof PercentField>,
  'label' | 'valueBasisPoints' | 'onValueChange'
> & {
  variant: string
  initial?: number | null
}

function Example({ variant, initial = null, ...field }: ExampleProps) {
  const [value, setValue] = useState(initial)

  return (
    <Variant name={variant}>
      <PercentField
        label="Late fee"
        valueBasisPoints={value}
        onValueChange={setValue}
        {...field}
      />
    </Variant>
  )
}

export default function PercentFieldPreview() {
  return (
    <>
      <Example variant="Filled, hint" initial={500} hint="$50 on $1,000 rent" />
      <Example variant="Empty" placeholder="0%" />
      <Example variant="Decimals" initial={525} />
      <Example variant="Error" initial={0} error="Enter more than 0%" />
      <Example variant="Disabled" initial={500} disabled />
    </>
  )
}
