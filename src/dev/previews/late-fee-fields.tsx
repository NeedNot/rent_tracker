import { useState } from 'react'
import LateFeeFields, {
  type LateFeeDraft,
} from '../../components/ui/late-fee-fields'
import Variant from '../variant'

type ExampleProps = {
  name: string
  initial: LateFeeDraft
  rentCents?: number
  showCaption?: boolean
}

function Example({
  name,
  initial,
  rentCents = 100_000,
  showCaption,
}: ExampleProps) {
  const [draft, setDraft] = useState(initial)

  return (
    <Variant name={name}>
      <LateFeeFields
        {...draft}
        rentCents={rentCents}
        showCaption={showCaption}
        onChange={(changes) => setDraft({ ...draft, ...changes })}
      />
    </Variant>
  )
}

export default function LateFeeFieldsPreview() {
  return (
    <>
      <Example
        name="Dollar amount"
        initial={{
          lateFeeUnit: 'cents',
          lateFeeAmount: 5000,
          gracePeriodDays: 5,
        }}
      />
      <Example
        name="Percent, on a tenant's own rent"
        initial={{
          lateFeeUnit: 'basisPoints',
          lateFeeAmount: 500,
          gracePeriodDays: 5,
        }}
        rentCents={152_500}
      />
      <Example
        name="No fee"
        initial={{
          lateFeeUnit: 'basisPoints',
          lateFeeAmount: null,
          gracePeriodDays: 0,
        }}
      />
      <Example
        name="Under a heading, without the caption"
        initial={{
          lateFeeUnit: 'basisPoints',
          lateFeeAmount: 500,
          gracePeriodDays: 5,
        }}
        showCaption={false}
      />
    </>
  )
}
