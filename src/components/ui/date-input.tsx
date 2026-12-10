import type { ComponentProps } from 'react'

export default function DateInput(
  props: Omit<ComponentProps<'input'>, 'type' | 'className'>,
) {
  return (
    <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center rounded-xl border px-3">
      <input
        type="date"
        className="user-invalid:text-danger w-full min-w-0 bg-transparent font-semibold tabular-nums outline-none"
        {...props}
      />
    </div>
  )
}
