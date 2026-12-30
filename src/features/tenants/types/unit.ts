import type { Standing } from './tenant-status'

export type Unit = {
  unit: string
  tenant: { id: string; name: string } & Standing
}

// one tenant's credit doesn't lower what the others owe
export const sumUnits = (units: Unit[]) =>
  units.reduce(
    (sum, { tenant }) => ({
      paidCents: sum.paidCents + tenant.paidCents,
      owedCents: sum.owedCents + Math.max(tenant.balanceCents, 0),
    }),
    { paidCents: 0, owedCents: 0 },
  )
