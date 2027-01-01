import { useOutletContext, useSearchParams } from 'react-router'
import EditLeases from '../../features/leases/components/edit-leases'
import { leaseToShow } from '../../features/leases/types/lease-details'
import type { LooseEnd } from '../../features/leases/types/loose-ends'
import type { Statement } from '../../features/ledger/types/statement'
import { useClosePopup } from '../../hooks/use-close-popup'

// what the Rent page gives it
export type EditLeasesContext = {
  statement: Statement
  onLooseEnds: (looseEnds: LooseEnd[]) => void
}

export default function EditLeasesRoute() {
  const { statement, onLooseEnds } = useOutletContext<EditLeasesContext>()
  const { tenant, leases } = statement
  const [search] = useSearchParams()
  const close = useClosePopup(`/tenants/${tenant.id}/rent`)
  const month = search.get('add')
  const leaseId = search.get('lease') ?? leaseToShow(leases, tenant.today)?.id

  return (
    <EditLeases
      tenantId={tenant.id}
      leases={leases}
      start={
        month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)
          ? { month }
          : leaseId
            ? { leaseId }
            : null
      }
      today={tenant.today}
      onClosed={(looseEnds) => {
        close()
        onLooseEnds(looseEnds)
      }}
    />
  )
}
