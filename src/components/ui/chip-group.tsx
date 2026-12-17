import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'

const variants = {
  tiles: {
    group: 'grid grid-cols-3 gap-2',
    chip: 'border-line bg-surface data-checked:border-brand data-checked:bg-brand/10 data-checked:text-brand ring-brand h-12 justify-center rounded-xl px-2 text-center leading-tight font-medium data-checked:font-semibold data-checked:ring-1 data-checked:ring-inset',
  },
  pills: {
    group: 'flex flex-wrap gap-2',
    chip: 'border-line bg-surface data-checked:border-ink data-checked:bg-ink h-10 rounded-full px-4 font-semibold data-checked:text-white',
  },
}

type ChipGroupProps<T extends string> = {
  labelledBy?: string
  label?: string
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: string }[]
  variant?: keyof typeof variants
}

export default function ChipGroup<T extends string>({
  labelledBy,
  label,
  value,
  onChange,
  options,
  variant = 'tiles',
}: ChipGroupProps<T>) {
  const { group, chip } = variants[variant]

  return (
    <RadioGroup
      aria-labelledby={labelledBy}
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className={group}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className={`focus-visible:outline-brand flex cursor-pointer items-center gap-1.5 border text-sm transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 ${chip}`}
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
