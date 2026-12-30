import { Field } from '@base-ui/react/field'
import { CaretDownIcon, type Icon } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import FieldFrame from './field-frame'
import FieldLayout, { type FieldLayoutProps } from './field-layout'

export type PickerOption<T> = {
  value: T
  label: string
  /** Options in a row with the same group get it as a heading. */
  group?: string
}

export type PickerProps<T extends string | number> = FieldLayoutProps & {
  value: T | null
  onValueChange: (value: T) => void
  options: PickerOption<T>[]
  placeholder?: string
  icon?: Icon
}

// The device's own list, under the design's field.
export default function Picker<T extends string | number>({
  label,
  hint,
  error,
  disabled,
  value,
  onValueChange,
  options,
  placeholder,
  icon: Icon = CaretDownIcon,
}: PickerProps<T>) {
  const renderOption = (option: PickerOption<T>) => (
    <option key={option.value} value={option.value} className="text-primary">
      {option.label}
    </option>
  )

  return (
    <FieldLayout label={label} hint={hint} error={error} disabled={disabled}>
      <FieldFrame variant="line" className="relative h-11">
        <Field.Control
          value={value ?? ''}
          render={(control) => (
            <select
              {...(control as React.ComponentProps<'select'>)}
              onChange={({ target }) => {
                const chosen = options.find(
                  (option) => String(option.value) === target.value,
                )
                if (chosen) onValueChange(chosen.value)
              }}
              // pt-0.5 levels the text with an input's, which sits 1px lower
              className={cn(
                'disabled:text-disabled h-full w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pt-0.5 pr-7 disabled:cursor-auto disabled:opacity-100',
                value === null
                  ? 'type-body text-secondary'
                  : 'type-body-strong text-primary',
              )}
            >
              {value === null && (
                <option value="" disabled hidden>
                  {placeholder}
                </option>
              )}
              {groupOptions(options).map(({ group, options }) =>
                group ? (
                  <optgroup key={group} label={group} className="text-primary">
                    {options.map(renderOption)}
                  </optgroup>
                ) : (
                  options.map(renderOption)
                ),
              )}
            </select>
          )}
        />
        <Icon
          aria-hidden
          weight="bold"
          size={20}
          className="text-primary pointer-events-none absolute right-0 in-data-disabled:opacity-40"
        />
      </FieldFrame>
    </FieldLayout>
  )
}

const groupOptions = <T,>(options: PickerOption<T>[]) => {
  const groups: { group?: string; options: PickerOption<T>[] }[] = []
  for (const option of options) {
    const last = groups.at(-1)
    if (last && last.group === option.group) last.options.push(option)
    else groups.push({ group: option.group, options: [option] })
  }
  return groups
}
