import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { cn } from '../../lib/utils'

const grids = {
  2: 'grid grid-cols-2',
  3: 'grid grid-cols-3',
  4: 'grid grid-cols-4',
  5: 'grid grid-cols-5',
  6: 'grid grid-cols-6',
  // a row of four over a row of three
  '4+3': 'grid grid-cols-12 *:col-span-4 *:nth-[-n+4]:col-span-3',
}

type ChipGroupProps<T extends string> = {
  label: string
  value: T
  onValueChange: (value: T) => void
  // the note goes under the label
  options: { value: T; label: string; note?: string; count?: number }[]
  disabled?: boolean
  // chips of equal width, for a choice in a form
  columns?: keyof typeof grids
}

export default function ChipGroup<T extends string>({
  label,
  value,
  onValueChange,
  options,
  disabled,
  columns,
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
      className={
        columns ? cn('gap-1.5', grids[columns]) : 'flex flex-wrap gap-2'
      }
    >
      {options.map((option) => (
        <Toggle<T>
          key={option.value}
          value={option.value}
          className={cn(
            'focus-ring type-caption-strong data-disabled:text-disabled flex min-h-11 items-center justify-center gap-1.5 py-1',
            columns ? 'px-1' : 'px-3.5',
            option.value === value
              ? 'press-solid bg-action text-on-color data-disabled:bg-(--border-color-disabled)'
              : 'press-quiet bg-muted text-primary data-disabled:bg-disabled',
          )}
        >
          {option.note ? (
            <span className="flex flex-col items-center">
              {option.label}{' '}
              <span
                className={cn(
                  'type-caption',
                  option.value !== value && !disabled && 'text-secondary',
                )}
              >
                {option.note}
              </span>
            </span>
          ) : (
            option.label
          )}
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
