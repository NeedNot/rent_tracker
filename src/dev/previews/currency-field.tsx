import { useState, type ComponentProps } from 'react'
import CurrencyField from '../../components/ui/currency-field'
import Variant from '../variant'

type ExampleProps = Omit<
  ComponentProps<typeof CurrencyField>,
  'label' | 'valueCents' | 'onValueChange'
> & {
  variant: string
  label?: string
  initial?: number | null
}

function Example({
  variant,
  label = 'Late fee',
  initial = null,
  ...field
}: ExampleProps) {
  const [cents, setCents] = useState(initial)

  return (
    <Variant name={variant}>
      <CurrencyField
        label={label}
        valueCents={cents}
        onValueChange={setCents}
        {...field}
      />
    </Variant>
  )
}

function FormExample() {
  const [cents, setCents] = useState<number | null>(152550)
  const [submitted, setSubmitted] = useState('Not submitted')

  return (
    <Variant name="In a form: Enter submits what is typed">
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(`Submitted ${cents}`)
        }}
      >
        <CurrencyField
          label="Amount"
          valueCents={cents}
          onValueChange={setCents}
        />
        <p className="type-caption">
          <output>Value {String(cents)}</output>. <output>{submitted}</output>
        </p>
        <button type="submit" className="focus-ring type-body-link self-start">
          Submit
        </button>
      </form>
    </Variant>
  )
}

export default function CurrencyFieldPreview() {
  return (
    <>
      <Example variant="Filled" initial={5000} />
      <Example variant="Empty" placeholder="$50" />
      <Example variant="Error" initial={0} error="Enter more than $0" />
      <Example variant="Disabled" initial={5000} disabled />
      <Example
        variant="Thousands, hint"
        label="Rent"
        initial={152500}
        hint="Due on the 1st"
      />
      <Example variant="Largest amount" label="Rent" initial={999999999} />
      <FormExample />
    </>
  )
}
