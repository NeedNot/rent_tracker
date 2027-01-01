import LeaseTimeline from '../../features/leases/components/lease-timeline'
import type { TimelineItem } from '../../features/leases/types/lease-timeline'
import Variant from '../variant'

const to = '/dev/lease-timeline'

const current = {
  type: 'lease',
  id: 'current',
  rentCents: 155000,
  note: 'Due the 1st, 2 months left',
  progress: 0.9,
  current: true,
  to,
} satisfies TimelineItem

const past: TimelineItem[] = [
  { type: 'date', date: '2025-03-01', label: 'Lease started' },
  { type: 'gap', note: '2 months, nothing was charged', to },
  { type: 'date', date: '2024-12-31', label: 'Lease ended' },
  {
    type: 'lease',
    id: 'past',
    rentCents: 147500,
    note: 'Due the 5th',
    progress: 1,
    current: false,
    to,
  },
  { type: 'date', date: '2024-01-01', label: 'Lease started' },
]

export default function LeaseTimelinePreview() {
  return (
    <>
      <Variant name="With an end date">
        <LeaseTimeline
          items={[
            { type: 'date', date: '2027-02-28', label: 'Lease ends' },
            current,
            ...past,
          ]}
        />
      </Variant>

      <Variant name="No end date">
        <LeaseTimeline
          items={[
            { type: 'openEnd', to },
            { ...current, note: 'Due the 1st', progress: 0.5 },
            ...past,
          ]}
        />
      </Variant>

      <Variant name="Next lease not started, one date between">
        <LeaseTimeline
          items={[
            { type: 'date', date: '2028-02-29', label: 'Lease ends' },
            {
              type: 'lease',
              id: 'next',
              rentCents: 160000,
              note: 'Due the 1st, starts in 2 months',
              progress: 0,
              current: false,
              to,
            },
            { type: 'date', date: '2027-03-01', label: 'Rent changes' },
            current,
            { type: 'date', date: '2025-03-01', label: 'Lease started' },
          ]}
        />
      </Variant>

      <Variant name="A lease first and last">
        <LeaseTimeline
          items={[
            current,
            { type: 'date', date: '2025-03-01', label: 'Rent changed' },
            {
              type: 'lease',
              id: 'last',
              rentCents: 147500,
              note: 'Due the 5th',
              progress: 1,
              current: false,
              to,
            },
          ]}
        />
      </Variant>

      <Variant name="Long text, large amount">
        <div className="w-55">
          <LeaseTimeline
            items={[
              { type: 'openEnd', to },
              {
                ...current,
                rentCents: 111155050,
                note: 'Due the 31st, or the last day of a shorter month, 11 months left',
              },
              {
                type: 'date',
                date: '2025-09-30',
                label: 'Lease started, rent changed',
              },
              {
                type: 'gap',
                note: '14 months, nothing was charged for the whole time it was empty',
                to,
              },
              { type: 'date', date: '2024-01-01', label: 'Lease ended' },
            ]}
          />
        </div>
      </Variant>
    </>
  )
}
