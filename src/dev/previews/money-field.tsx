import { useState, type ComponentProps } from 'react'
import MoneyField from '../../components/ui/money-field'
import Variant from '../variant'

type ExampleProps = Omit<
  ComponentProps<typeof MoneyField>,
  'label' | 'valueCents' | 'onValueChange'
> & {
  variant: string
  initial?: number | null
}

function Example({ variant, initial = null, ...field }: ExampleProps) {
  const [cents, setCents] = useState(initial)

  return (
    <Variant name={variant}>
      <MoneyField
        label="Amount"
        valueCents={cents}
        onValueChange={setCents}
        {...field}
      />
    </Variant>
  )
}

function ValueExample() {
  const [cents, setCents] = useState<number | null>(null)

  return (
    <Variant name="Empty, with the value it gives">
      <MoneyField label="Amount" valueCents={cents} onValueChange={setCents} />
      <output className="type-caption">Value {String(cents)}</output>
    </Variant>
  )
}

export default function MoneyFieldPreview() {
  const hint = 'That is $100 more than Dana owes.'

  return (
    <>
      <Example variant="Filled" initial={65000} />
      <Example variant="Filled, hint" initial={65000} hint={hint} />
      <Example variant="Error" initial={65000} error={hint} />
      <Example variant="Disabled" initial={65000} hint={hint} disabled />
      <Example variant="Disabled, empty" disabled />
      <ValueExample />
      <Example variant="Empty, error" error="Enter an amount" />
      <Example variant="Thousands" initial={190000} />
      <Example variant="Cents" initial={123450} />
      <Example
        variant="Largest amount, long hint"
        initial={999999999}
        hint="That is $9,999,349.99 more than Dana Whitfield-Montgomery owes, and it stays as credit."
      />
    </>
  )
}
