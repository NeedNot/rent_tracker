import { Link } from 'react-router'
import AmountCell from '../../../components/ui/amount-cell'
import Row from '../../../components/ui/row'
import StatusMark from '../../../components/ui/status-mark'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { tenantStatus } from '../types/tenant-status'
import type { Unit } from '../types/unit'
import { owedWidth, paidWidth } from './tenant-columns'

const STATUSES = {
  paid: { mark: 'paid', word: 'Paid' },
  partPaid: { mark: 'part', word: 'Part paid' },
  late: { mark: 'late', word: 'Late' },
  due: { mark: 'due', word: 'Due' },
  paidAhead: { mark: 'paid', word: 'Paid ahead' },
  noRent: { mark: 'none', word: 'No rent set' },
} as const

export default function TenantRow({ unit, tenant }: Unit) {
  const { id, name, paidCents, balanceCents } = tenant
  const status = tenantStatus(tenant)
  const { mark, word } = STATUSES[status]
  const isBehind = status === 'partPaid' || status === 'late'
  const isCredit = balanceCents < 0
  const paid = formatCents(paidCents)
  const balance = formatCents(Math.abs(balanceCents))
  const amounts =
    status === 'noRent'
      ? ''
      : `, ${paid} paid, ${balance} ${isCredit ? 'credit' : 'owed'}`

  return (
    <Row
      pressable
      render={<Link to={`/tenants/${id}`} />}
      className="min-h-15.5 py-2.5"
    >
      {/* the columns mean nothing read in order, so a screen reader gets a sentence */}
      <span className="sr-only">{`Unit ${unit}, ${name}, ${word}${amounts}`}</span>
      <span aria-hidden className="flex min-w-0 flex-1 items-center">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="type-body-strong wrap-anywhere">{unit}</span>
          <span className="type-caption text-secondary flex flex-wrap gap-x-2">
            <span className="wrap-anywhere">{name}</span>
            <span className="flex items-center gap-1.25 whitespace-nowrap">
              <StatusMark status={mark} />
              {word}
            </span>
          </span>
        </span>
        {status !== 'noRent' && (
          <>
            <AmountCell width={paidWidth}>{paid}</AmountCell>
            <AmountCell width={owedWidth} className="flex flex-col">
              <span className={cn('type-body-strong', isBehind && 'text-late')}>
                {balance}
              </span>
              {isCredit && (
                <span className="type-caption text-secondary">credit</span>
              )}
            </AmountCell>
          </>
        )}
      </span>
    </Row>
  )
}
