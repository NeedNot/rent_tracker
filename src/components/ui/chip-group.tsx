import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { cn } from '../../lib/utils'

type ChipGroupProps<T extends string> = {
  label: string
  value: T
  onValueChange: (value: T) => void
  options: { value: T; label: string; count?: number }[]
  disabled?: boolean
}

export default function ChipGroup<T extends string>({
  label,
  value,
  onValueChange,
  options,
  disabled,
}: ChipGroupProps<T>) {
  return (
    <ToggleGroup<T>
      aria-label={label}
      value={[value]}
      onValueChange={([next]) => {
        // pressing the selected chip reports nothing pressed; one stays on
        if (next !== undefined) onValueChange(next)
      }}
      disabled={disabled}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <Toggle<T>
          key={option.value}
          value={option.value}
          className={cn(
            'focus-ring type-caption-strong data-disabled:text-disabled flex min-h-11 items-center justify-center gap-1.5 px-3.5 py-1',
            option.value === value
              ? 'press-solid bg-action text-on-color data-disabled:bg-(--border-color-disabled)'
              : 'press-quiet bg-muted text-primary data-disabled:bg-disabled',
          )}
        >
          {option.label}
          {option.count !== undefined && (
            // the space keeps the spoken name "Behind 3", not "Behind3"
            <>
              {' '}
              <span>{option.count}</span>
            </>
          )}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
