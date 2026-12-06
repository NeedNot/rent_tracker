import type { ReactNode } from 'react'
import { tenantStatusStyles, type TenantStatus } from '../types/tenant-status'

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
      <ul className="divide-line-subtle rounded-card border-line bg-surface divide-y overflow-hidden border">
        {children}
      </ul>
    </section>
  )
}
