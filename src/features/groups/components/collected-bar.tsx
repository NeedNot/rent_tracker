import { Meter } from '@base-ui/react/meter'
import { formatCents } from '../../../utils/currency'

type CollectedBarProps = {
  collectedCents: number
  owedCents: number
}

export default function CollectedBar({
  collectedCents,
  owedCents,
}: CollectedBarProps) {
  const words = `${formatCents(collectedCents)} collected, ${formatCents(owedCents)} owed`

  return (
    <Meter.Root
      value={collectedCents}
      // an empty range would be min = max = 0
      max={collectedCents + owedCents || 1}
      aria-label={words}
      getAriaValueText={() => words}
      className="flex h-5 w-full gap-0.5"
    >
      {collectedCents > 0 && (
        <div
          className="bg-inverse min-w-1 basis-0"
          style={{ flexGrow: collectedCents }}
        />
      )}
      {owedCents > 0 && (
        <div
          className="bg-late min-w-1 basis-0"
          style={{ flexGrow: owedCents }}
        />
      )}
    </Meter.Root>
  )
}
