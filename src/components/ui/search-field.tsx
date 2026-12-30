import { Input } from '@base-ui/react/input'
import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useRef, type RefObject } from 'react'
import { cn } from '../../lib/utils'
import FieldFrame from './field-frame'

type SearchFieldProps = {
  value: string
  onValueChange: (value: string) => void
  placeholder: string
  disabled?: boolean
  // to move the focus here from outside
  inputRef?: RefObject<HTMLInputElement | null>
}

export default function SearchField({
  value,
  onValueChange,
  placeholder,
  disabled,
  inputRef,
}: SearchFieldProps) {
  const ownRef = useRef<HTMLInputElement>(null)
  const input = inputRef ?? ownRef

  return (
    // a label, so that tapping anywhere in the box focuses the input
    <FieldFrame
      variant="box"
      render={<label />}
      className={cn('h-13 gap-2.5 px-4', !disabled && 'cursor-text')}
      onMouseDown={(event) => {
        // keeps the focus, and so the phone keyboard, while pressing around the input
        if (event.target !== input.current) event.preventDefault()
      }}
    >
      <MagnifyingGlassIcon
        weight="bold"
        className={cn('size-5 shrink-0', disabled && 'opacity-40')}
      />
      <Input
        ref={input}
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.blur()
          }
          // an empty field leaves Escape to whatever is around it
          if (event.key === 'Escape' && value) {
            event.preventDefault()
            event.stopPropagation()
            onValueChange('')
          }
        }}
        className="type-body placeholder:text-secondary disabled:text-disabled h-full min-w-0 flex-1 appearance-none bg-transparent text-ellipsis [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && !disabled && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onValueChange('')
            input.current?.focus()
          }}
          // 44px to press, taking the icon's 20px in the row
          className="press-quiet focus-ring-inside -m-3 flex size-11 shrink-0 items-center justify-center"
        >
          <XIcon weight="bold" className="size-5" />
        </button>
      )}
    </FieldFrame>
  )
}
