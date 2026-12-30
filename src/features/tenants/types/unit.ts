import type { Standing } from './tenant-status'

export type Unit = {
  unit: string
  tenant: { id: string; name: string } & Standing
}

export type UnitStatement = Unit & {
  // the unpaid late fees within the balance
  lateFeeCents: number
  // the oldest charge that isn't paid in full
  unpaid: { dueOn: string; paidCents: number } | null
}

const floorOf = (unit: string) => Number(/\d+/.exec(unit)?.[0] ?? 0)

// highest floor first: 4A, 4B, 3A
export const compareUnits = (a: string, b: string) =>
  floorOf(b) - floorOf(a) || a.localeCompare(b)

// one tenant's credit doesn't lower what the others owe
export const sumUnits = (units: Unit[]) =>
  units.reduce(
    (sum, { tenant }) => ({
      paidCents: sum.paidCents + tenant.paidCents,
      owedCents: sum.owedCents + Math.max(tenant.balanceCents, 0),
    }),
    { paidCents: 0, owedCents: 0 },
  )
