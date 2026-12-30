import { cn } from '../../lib/utils'

const sizes = {
  lg: 'type-title-md',
  md: 'type-title-sm',
}

type StatProps = {
  label: string
  value: string
  size?: keyof typeof sizes
  late?: boolean
}

// in em, in the Title/Medium and Title/Small type, rounded up
const textWidth = (text: string) =>
  [...text].reduce(
    (sum, character) => sum + (/[.,]/.test(character) ? 0.27 : 0.53),
    0,
  )

export default function Stat({ label, value, size = 'md', late }: StatProps) {
  return (
    <div className="@container flex flex-col gap-0.5 py-3">
      <dt className="type-caption text-secondary wrap-anywhere">{label}</dt>
      <dd className={cn('whitespace-nowrap', sizes[size], late && 'text-late')}>
        {/* a value too long for its column shrinks until it fits, on the same baseline */}
        <span
          className="leading-none"
          style={{ fontSize: `min(1em, ${100 / textWidth(value)}cqw)` }}
        >
          {value}
        </span>
      </dd>
    </div>
  )
}
