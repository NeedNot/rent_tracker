import { useLateFeeAnswers } from '../../charges/api/late-fee-answers'
import { useGroup } from '../../groups/api/get-group'
import { useLeases } from '../../leases/api/get-leases'
import { usePaymentLogs } from '../../payments/api/payment-log'
import { useTenant } from '../../tenants/api/get-tenant'
import type { Statement } from '../types/statement'
import { useLedger } from './get-ledger'
import { useRentHistory } from './get-rent-history'

// Brings together what the Tenant and Ledger screens show. Waits while the id is ''.
export const useStatement = (tenantId: string) => {
  const tenant = useTenant(tenantId)
  const group = useGroup(tenant.data?.groupId)
  const leases = useLeases(tenantId)
  const ledger = useLedger(tenantId)
  const history = useRentHistory(tenantId)
  const logs = usePaymentLogs(tenantId)
  const answers = useLateFeeAnswers(tenantId)

  const statement: Statement | undefined =
    tenant.data &&
    group.data &&
    leases.data &&
    ledger.data &&
    history.data &&
    logs.data &&
    answers.data
      ? {
          ...history.data,
          tenant: tenant.data,
          groupName: group.data.name,
          balanceCents: ledger.data.summary.balanceCents,
          isLate: ledger.data.summary.isLate,
          rows: ledger.data.rows,
          leases: leases.data,
          paymentLogs: logs.data,
          lateFeeAnswers: answers.data,
        }
      : undefined

  return {
    // undefined while it loads
    statement,
    // comes before the rest; null when there is no such tenant
    tenant: tenant.data,
    failed: [tenant, group, leases, ledger, history, logs, answers].filter(
      (query) => query.isLoadingError,
    ),
  }
}
