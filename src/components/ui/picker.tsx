import { Select } from '@base-ui/react/select'
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import FieldFrame from './field-frame'
import FieldLayout, { type FieldLayoutProps } from './field-layout'

type PickerProps<T extends string | number> = FieldLayoutProps & {
  value: T | null
  onValueChange: (value: T) => void
  options: { value: T; label: string }[]
  placeholder?: string
}

export default function Picker<T extends string | number>({
  label,
  hint,
  error,
  disabled,
  value,
  onValueChange,
  options,
  placeholder,
}: PickerProps<T>) {
  return (
    <FieldLayout
      label={label}
      hint={hint}
      error={error}
      disabled={disabled}
      nativeLabel={false}
    >
      <Select.Root<T>
        value={value}
        onValueChange={(next) => {
          if (next !== null) onValueChange(next)
        }}
        items={options}
      >
        <FieldFrame
          variant="line"
          render={<Select.Trigger />}
          // pt-0.5 levels the text with an input's, which sits 1px lower than a button's
          className="type-body-strong data-placeholder:type-body data-placeholder:text-secondary data-disabled:text-disabled data-popup-open:border-action h-11 gap-2 pt-0.5 text-left"
        >
          <Select.Value
            placeholder={placeholder}
            className="min-w-0 flex-1 truncate"
          />
          <Select.Icon className="text-primary shrink-0 in-data-disabled:opacity-40">
            <CaretDownIcon weight="bold" size={20} />
          </Select.Icon>
        </FieldFrame>
        <Select.Portal>
          <Select.Positioner
            // over a scrolled page, "absolute" opens at the wrong height for a moment in a dialog
            positionMethod="fixed"
            alignItemWithTrigger={false}
            align="start"
            collisionPadding={{ top: 8, bottom: 8, left: 16, right: 16 }}
            className="z-20"
          >
            <Select.Popup
              aria-label={label}
              className="bg-page border-strong max-h-(--available-height) w-(--anchor-width) min-w-40 overflow-y-auto overscroll-contain border-2 outline-none"
            >
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className="press-quiet focus-ring-inside data-selected:type-body-strong flex min-h-11 items-center gap-2 px-3 py-2 data-highlighted:[--press-color:var(--background-color-quiet-hover)]"
                >
                  <Select.ItemText className="min-w-0 flex-1 wrap-break-word">
                    {option.label}
                  </Select.ItemText>
                  <Select.ItemIndicator className="text-action shrink-0">
                    <CheckIcon weight="bold" size={20} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </FieldLayout>
  )
}
