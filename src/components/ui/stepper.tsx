import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

type StepperProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  format: (value: number) => string
  decrementLabel: string
  incrementLabel: string
}

const HOLD_DELAY_MS = 400
const START_INTERVAL_MS = 120
const MIN_INTERVAL_MS = 30

export default function Stepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  format,
  decrementLabel,
  incrementLabel,
}: StepperProps) {
  const latest = useRef({ value, onChange, min, max })
  useLayoutEffect(() => {
    latest.current = { value, onChange, min, max }
  })
  const timer = useRef<number>(undefined)

  const stop = () => window.clearTimeout(timer.current)
  useEffect(() => stop, [])

  const step = (delta: number) => {
    const { value, onChange, min, max } = latest.current
    const next = Math.min(max, Math.max(min, value + delta))
    if (next === value) return false
    onChange(next)
    return true
  }

  const startHold = (delta: number) => {
    stop()
    if (!step(delta)) return
    let interval = START_INTERVAL_MS
    const repeat = () => {
      if (!step(delta)) return
      interval = Math.max(MIN_INTERVAL_MS, interval * 0.9)
      timer.current = window.setTimeout(repeat, interval)
    }
    timer.current = window.setTimeout(repeat, HOLD_DELAY_MS)
  }

  const holdProps = (delta: number) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      startHold(delta)
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    // detail is 0 only for keyboard activation; pointer presses are handled above
    onClick: (event: MouseEvent) => {
      if (event.detail === 0) step(delta)
    },
  })

  return (
    <div className="flex shrink-0 items-center gap-1">
      <StepButton
        label={decrementLabel}
        disabled={value <= min}
        {...holdProps(-1)}
      >
        <path d="M5 12h14" />
      </StepButton>
      <output
        aria-live="polite"
        className="font-display min-w-15 text-center text-lg font-semibold tabular-nums"
      >
        {format(value)}
      </output>
      <StepButton
        label={incrementLabel}
        disabled={value >= max}
        {...holdProps(1)}
      >
        <path d="M12 5v14M5 12h14" />
      </StepButton>
    </div>
  )
}

type StepButtonProps = Omit<
  ComponentProps<'button'>,
  'aria-label' | 'children'
> & {
  label: string
  children: ReactNode
}

function StepButton({ label, children, ...props }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className="border-line focus-visible:outline-brand flex size-10 shrink-0 touch-manipulation items-center justify-center rounded-full border transition-colors select-none focus-visible:outline-2 active:bg-black/5 disabled:opacity-40"
      {...props}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        {children}
      </svg>
    </button>
  )
}
