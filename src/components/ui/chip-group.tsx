import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'

type ChipGroupProps<T extends string> = {
  labelledBy: string
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: string }[]
}

export default function ChipGroup<T extends string>({
  labelledBy,
  value,
  onChange,
  options,
}: ChipGroupProps<T>) {
  return (
    <RadioGroup
      aria-labelledby={labelledBy}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className="grid grid-cols-3 gap-2"
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className="border-line bg-surface data-checked:border-brand data-checked:bg-brand/10 data-checked:text-brand ring-brand focus-visible:outline-brand flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-center text-sm leading-tight font-medium transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 data-checked:font-semibold data-checked:ring-1 data-checked:ring-inset"
        >
          <Radio.Indicator className="flex">
            <Check aria-hidden className="size-4" strokeWidth={2.6} />
          </Radio.Indicator>
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
