import type { ReactNode } from 'react'
import { useHasFailure } from '../../hooks/use-has-failure'
import { cn } from '../../lib/utils'

type BottomBarProps = { text: string } & (
  | { action: ReactNode; actions?: never }
  // two buttons, the main one first
  | { actions: ReactNode; action?: never }
)

export default function BottomBar({ text, action, actions }: BottomBarProps) {
  // the error snackbar takes its place
  const hidden = useHasFailure()

  return (
    <div
      inert={hidden}
      className={cn(
        'bg-inverse text-inverse fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-xl px-4 pt-5 pb-[max(--spacing(8),env(safe-area-inset-bottom))] transition-transform duration-250 ease-out motion-reduce:transition-none starting:translate-y-full',
        hidden && 'translate-y-full',
        actions
          ? 'flex-col gap-3.5'
          : // at least as tall as the tab bar it covers
            'min-h-[calc(--spacing(14.5)+max(--spacing(5),env(safe-area-inset-bottom)))] items-center gap-4',
      )}
    >
      {/* stays the same element when the question turns into the answer, so the change is read out */}
      <p role="status" className="min-w-0 flex-1 wrap-anywhere">
        {text}
      </p>
      {actions ? (
        <div className="grid grid-cols-[1fr_minmax(--spacing(30),auto)] gap-2">
          {actions}
        </div>
      ) : (
        // the 44px press area doesn't make the bar taller
        <div className="-my-2.75 flex shrink-0">{action}</div>
      )}
    </div>
  )
}
