import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { CheckCircleIcon, CircleIcon } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import Row from './row'
import RowList from './row-list'

type ChoiceListProps<T extends string> = {
  label: string
  value: T
  onValueChange: (value: T) => void
  options: { value: T; label: string; note?: string }[]
  disabled?: boolean
}

export default function ChoiceList<T extends string>({
  label,
  value,
  onValueChange,
  options,
  disabled,
}: ChoiceListProps<T>) {
  return (
    <RowList
      ruled
      render={
        <RadioGroup<T>
          aria-label={label}
          value={value}
          onValueChange={(next) => onValueChange(next)}
          disabled={disabled}
        />
      }
    >
      {options.map((option) => (
        // a label, so the whole row presses while focus shows on the circle
        <Row
          key={option.value}
          pressable
          render={<label />}
          data-disabled={disabled ? '' : undefined}
          className="data-disabled:text-disabled min-h-15.5 gap-3 pt-2.75 pb-2.5"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere">
            <span className="type-body-strong">{option.label}</span>
            {option.note && (
              <span className="type-caption text-secondary">{option.note}</span>
            )}
          </span>
          <Radio.Root<T>
            value={option.value}
            className={cn(
              'focus-ring -m-1 flex size-8 shrink-0 items-center justify-center data-disabled:text-(--border-color-disabled)',
              option.value === value ? 'text-action' : 'text-secondary',
            )}
          >
            {option.value === value ? (
              <CheckCircleIcon weight="fill" size={24} />
            ) : (
              <CircleIcon weight="bold" size={24} />
            )}
          </Radio.Root>
        </Row>
      ))}
    </RowList>
  )
}
