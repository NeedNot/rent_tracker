import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'

type SegmentedControlProps<T extends string> = {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
  size?: keyof typeof sizes
}

const sizes = {
  md: {
    group: 'rounded-xl p-1',
    item: 'h-11 flex-1 rounded-[10px]',
  },
  sm: {
    group: 'rounded-lg p-0.5',
    item: 'h-8 w-8 rounded-md text-sm',
  },
}

export default function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
  size = 'md',
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        if (next[0]) onChange(next[0] as T)
      }}
      className={`bg-line-subtle flex shrink-0 ${sizes[size].group}`}
    >
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          className={`text-ink-muted data-pressed:bg-surface data-pressed:text-ink focus-visible:outline-brand font-medium transition-colors focus-visible:outline-2 data-pressed:font-semibold data-pressed:shadow-sm ${sizes[size].item}`}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
