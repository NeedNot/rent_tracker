// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'
import { localToday } from '../../../utils/date'
import { ledgerKey } from '../../ledger/api/get-ledger'
import type { CancelReason } from '../types/cancel-reason'
import type { PaymentLog } from '../types/payment-log'

type Changes = Partial<Pick<PaymentLog, 'edited' | 'cancelled'>>

// forgotten when the page reloads
const changes = new Map<string, Changes>()

const remember = (id: string, change: Changes) =>
  changes.set(id, { ...changes.get(id), ...change })

const byMe = () => ({ name: null, on: localToday() })

export const rememberEdit = (id: string) => remember(id, { edited: byMe() })

export const rememberCancel = (id: string, reason: CancelReason) =>
  remember(id, { cancelled: { ...byMe(), reason } })

const getPaymentLogs = async (tenantId: string) => {
  const response = await client.api.payments.$get({ query: { tenantId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch payments: ${response.status}`)
  }
  const logs: Record<string, PaymentLog> = {}
  for (const { id, createdAt } of await response.json()) {
    const on = new Date(createdAt).toLocaleDateString('en-CA')
    logs[id] = {
      added: { name: null, on },
      edited: null,
      cancelled: null,
      ...changes.get(id),
    }
  }
  return logs
}

// who added, edited and cancelled each payment, by its id
export const usePaymentLogs = (tenantId: string) => {
  return useQuery({
    queryKey: [...ledgerKey(tenantId), 'payment-logs'],
    queryFn: () => getPaymentLogs(tenantId),
    enabled: tenantId !== '',
  })
}
