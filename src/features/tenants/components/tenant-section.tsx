import type { ReactNode } from 'react'
import { tenantStatusStyles, type TenantStatus } from '../types/tenant-status'
import { ItemGroup } from '../../../components/ui/item'

type TenantSectionProps = {
  status: TenantStatus
  children: ReactNode
}

export default function TenantSection({
  status,
  children,
}: TenantSectionProps) {
  const styles = tenantStatusStyles[status]

  return (
    <section aria-label={styles.label} className="flex flex-col gap-2">
      <h2
        className={`mx-1 flex items-center gap-2 text-xs font-semibold tracking-[0.8px] uppercase ${styles.text}`}
      >
        <span aria-hidden className={`size-2 rounded-full ${styles.dot}`} />
        {styles.label}
      </h2>
      <ItemGroup render={<ul />}>{children}</ItemGroup>
    </section>
  )
}
