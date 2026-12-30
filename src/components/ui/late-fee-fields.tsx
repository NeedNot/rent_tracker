import { useState } from 'react'
import type { TenantRules } from '../../../worker/db/schema'
import ChipGroup from './chip-group'
import CurrencyField from './currency-field'
import PercentField from './percent-field'
import Picker from './picker'
import { formatCents } from '../../utils/currency'
import {
  gracePeriodOptions,
  lateFeeCents,
  lateFeeUnitOptions,
} from '../../utils/late-fee'

// an empty amount is no late fee
export type LateFeeDraft = Pick<
  TenantRules,
  'lateFeeUnit' | 'gracePeriodDays'
> & { lateFeeAmount: number | null }

type LateFeeFieldsProps = LateFeeDraft & {
  onChange: (changes: Partial<LateFeeDraft>) => void
  // the rent in the example of what a percent comes to
  rentCents: number
  // off where a heading right above already says it
  showCaption?: boolean
}

const caption = 'Charge late fees as'

export default function LateFeeFields({
  lateFeeUnit,
  lateFeeAmount,
  gracePeriodDays,
  onChange,
  rentCents,
  showCaption = true,
}: LateFeeFieldsProps) {
  // comes back when switching back, since $50 isn't 50%
  const [otherAmount, setOtherAmount] = useState<number | null>(null)
  const changeAmount = (lateFeeAmount: number | null) =>
    onChange({ lateFeeAmount })
  const example = lateFeeCents(
    { lateFeeUnit, lateFeeAmount: lateFeeAmount ?? 0 },
    rentCents,
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        {showCaption && (
          // the chips already carry this name for screen readers
          <p aria-hidden className="type-caption text-secondary">
            {caption}
          </p>
        )}
        <ChipGroup
          label={caption}
          options={lateFeeUnitOptions}
          value={lateFeeUnit}
          onValueChange={(unit) => {
            onChange({ lateFeeUnit: unit, lateFeeAmount: otherAmount })
            setOtherAmount(lateFeeAmount)
          }}
        />
      </div>
      <div className="grid grid-cols-2 gap-x-4">
        {lateFeeUnit === 'cents' ? (
          <CurrencyField
            label="Late fee"
            placeholder="$0"
            valueCents={lateFeeAmount}
            onValueChange={changeAmount}
          />
        ) : (
          <PercentField
            label="Late fee"
            placeholder="0%"
            hint={`${formatCents(example)} on ${formatCents(rentCents)} rent`}
            valueBasisPoints={lateFeeAmount}
            onValueChange={changeAmount}
          />
        )}
        <Picker
          label="Days of grace"
          options={gracePeriodOptions}
          value={gracePeriodDays}
          onValueChange={(gracePeriodDays) => onChange({ gracePeriodDays })}
        />
      </div>
    </div>
  )
}
