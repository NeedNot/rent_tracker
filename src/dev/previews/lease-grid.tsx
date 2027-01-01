import { useState } from 'react'
import Button from '../../components/ui/button'
import LeaseGrid from '../../features/leases/components/lease-grid'
import type { GridLease } from '../../features/leases/types/lease-grid'
import { addMonths } from '../../utils/date'
import Variant from '../variant'

const first: GridLease = {
  key: 1,
  firstMonth: '2024-01',
  lastMonth: '2024-12',
  rentCents: 147500,
  color: 1,
}
const current: GridLease = {
  key: 2,
  firstMonth: '2025-03',
  lastMonth: '2027-02',
  rentCents: 155000,
  color: 2,
}
const added: GridLease = {
  key: 3,
  firstMonth: '2025-01',
  lastMonth: '2025-02',
  rentCents: 147500,
  color: 3,
}
const second: GridLease = {
  key: 4,
  firstMonth: '2025-02',
  lastMonth: '2025-02',
  rentCents: 150000,
  color: 4,
}

type ExampleProps = {
  name: string
  leases: GridLease[]
  selected?: number
  // what the form does to the grid from outside
  controls?: boolean
}

function Example({
  name,
  leases: start,
  selected: key,
  controls,
}: ExampleProps) {
  const [leases, setLeases] = useState(start)
  const [selected, setSelected] = useState(key ?? null)

  const add = (month: string) => {
    const lease: GridLease = {
      key: Date.now(),
      firstMonth: month,
      lastMonth: month,
      rentCents: null,
      color: 3,
    }
    setLeases(
      [...leases, lease].sort((a, b) =>
        a.firstMonth.localeCompare(b.firstMonth),
      ),
    )
    setSelected(lease.key)
  }

  const moveOldest = (months: number) =>
    setLeases(
      leases.map((lease, i) =>
        i === 0
          ? { ...lease, firstMonth: addMonths(lease.firstMonth, months) }
          : lease,
      ),
    )

  return (
    <Variant name={name}>
      <div className="border-subtle -mx-4 h-102.5 border-y">
        <LeaseGrid
          leases={leases}
          selected={selected}
          thisMonth="2026-12"
          onSelect={setSelected}
          onAdd={add}
        />
      </div>
      {controls && (
        <div className="flex gap-6">
          <Button variant="text" onClick={() => setSelected(leases[0].key)}>
            Select oldest
          </Button>
          <Button variant="text" onClick={() => moveOldest(-48)}>
            4 years earlier
          </Button>
        </div>
      )}
    </Variant>
  )
}

export default function LeaseGridPreview() {
  return (
    <>
      <Example
        name="Selected"
        leases={[first, current]}
        selected={2}
        controls
      />
      <Example
        name="Gap filled"
        leases={[first, added, current]}
        selected={3}
      />
      <Example
        name="Two in the gap"
        leases={[first, { ...added, lastMonth: '2025-01' }, second, current]}
        selected={4}
      />
      <Example
        name="Cutting into another"
        leases={[
          { ...first, lastMonth: '2025-04' },
          { ...current, firstMonth: '2025-05' },
        ]}
        selected={1}
      />
      <Example
        name="Change rent"
        leases={[
          first,
          { ...current, lastMonth: '2026-12' },
          {
            ...added,
            firstMonth: '2027-01',
            lastMonth: '2027-02',
            rentCents: 160000,
          },
        ]}
        selected={3}
      />
      <Example
        name="Renew lease, no end"
        leases={[
          first,
          current,
          {
            ...added,
            firstMonth: '2027-03',
            lastMonth: null,
            rentCents: 160000,
          },
        ]}
        selected={3}
      />
      <Example
        name="Leaves mid-month"
        leases={[first, { ...current, lastMonth: '2026-12', endNote: 'to 20' }]}
        selected={2}
      />
      <Example name="First lease deleted, none selected" leases={[current]} />
      <Example name="No leases" leases={[]} />
      <Example
        name="Long amounts"
        leases={[
          { ...first, lastMonth: '2024-01', rentCents: 1250000 },
          {
            ...first,
            key: 5,
            firstMonth: '2024-02',
            color: 2,
            rentCents: 155050,
          },
          { ...second, rentCents: 1250000 },
          { ...current, color: 3, rentCents: 155050, lastMonth: '2026-10' },
          {
            ...added,
            key: 6,
            firstMonth: '2026-11',
            lastMonth: null,
            rentCents: 1250050,
          },
        ]}
        selected={4}
      />
    </>
  )
}
