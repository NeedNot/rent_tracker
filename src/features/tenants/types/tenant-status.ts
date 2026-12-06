export type TenantStatus = 'late' | 'owes' | 'paid'

export const tenantStatusOrder: TenantStatus[] = ['late', 'owes', 'paid']

export const tenantStatusStyles: Record<
  TenantStatus,
  { label: string; text: string; dot: string; tile: string }
> = {
  late: {
    label: 'Late',
    text: 'text-danger',
    dot: 'bg-danger',
    tile: 'bg-danger-soft text-danger',
  },
  owes: {
    label: 'Owes',
    text: 'text-warning',
    dot: 'bg-warning-dot',
    tile: 'bg-warning-soft text-warning',
  },
  paid: {
    label: 'Paid up',
    text: 'text-success',
    dot: 'bg-success',
    tile: 'bg-success-soft text-success',
  },
}
