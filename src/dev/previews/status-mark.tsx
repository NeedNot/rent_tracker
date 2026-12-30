import StatusMark from '../../components/ui/status-mark'
import Variant from '../variant'

const STATUSES = [
  { status: 'paid', word: 'Paid' },
  { status: 'part', word: 'Part paid' },
  { status: 'late', word: 'Late' },
  { status: 'due', word: 'Due' },
  { status: 'none', word: 'No rent set' },
] as const

export default function StatusMarkPreview() {
  return (
    <Variant name="Next to a word">
      {STATUSES.map(({ status, word }) => (
        <span
          key={status}
          className="type-caption text-secondary flex items-center gap-1.25"
        >
          <StatusMark status={status} />
          {word}
        </span>
      ))}
    </Variant>
  )
}
