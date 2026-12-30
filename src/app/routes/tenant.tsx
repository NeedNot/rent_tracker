import { DotsThreeIcon, PhoneIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import Button from '../../components/ui/button'
import ButtonLink from '../../components/ui/button-link'
import LoadError from '../../components/ui/load-error'
import NotFound from '../../components/ui/not-found'
import { useDismissedLateFees } from '../../features/charges/api/late-fee-dismissals'
import LateFeeBar from '../../features/charges/components/late-fee-bar'
import { useGroup } from '../../features/groups/api/get-group'
import { useLeases } from '../../features/leases/api/get-leases'
import { useLedger } from '../../features/ledger/api/get-ledger'
import { useRentHistory } from '../../features/ledger/api/get-rent-history'
import { useTenant } from '../../features/tenants/api/get-tenant'
import TenantLoading from '../../features/tenants/components/tenant-loading'
import TenantStatement from '../../features/tenants/components/tenant-statement'
import type { TenantSheet } from '../../features/tenants/types/tenant-sheet'
import { phoneLink } from '../../utils/phone'

export default function TenantRoute() {
  const { tenantId = '' } = useParams()
  const tenant = useTenant(tenantId)
  const group = useGroup(tenant.data?.groupId)
  const leases = useLeases(tenantId)
  const ledger = useLedger(tenantId)
  const history = useRentHistory(tenantId)
  const dismissed = useDismissedLateFees(tenantId)

  const backTo = tenant.data ? `/groups/${tenant.data.groupId}` : '/'
  const queries = [tenant, group, leases, ledger, history, dismissed]
  const failed = queries.filter((query) => query.isLoadingError)

  if (tenant.data === null || failed.length > 0)
    return (
      <>
        <AppBar backTo={backTo} />
        <div className="px-4 pt-12">
          {tenant.data === null ? (
            <NotFound />
          ) : (
            <LoadError
              queries={failed}
              action={
                <ButtonLink to={backTo} variant="outline">
                  {tenant.data ? 'Back to group' : 'Back to groups'}
                </ButtonLink>
              }
            />
          )}
        </div>
      </>
    )

  // opens the sheets once they exist
  const open = (_sheet: TenantSheet) => {}
  const phone = tenant.data?.phone

  return (
    <>
      <AppBar backTo={backTo}>
        {phone && (
          <ButtonLink to={phoneLink(phone)} variant="icon" aria-label="Call">
            <PhoneIcon weight="bold" />
          </ButtonLink>
        )}
        <Button
          variant="icon"
          aria-label="More"
          onClick={() => open({ name: 'more' })}
        >
          <DotsThreeIcon weight="bold" />
        </Button>
      </AppBar>
      <div className="px-4">
        {!tenant.data ||
        !group.data ||
        !leases.data ||
        !ledger.data ||
        !history.data ||
        !dismissed.data ? (
          <TenantLoading />
        ) : (
          <TenantStatement
            // a note and a chosen month belong to their tenant
            key={tenantId}
            tenant={tenant.data}
            groupName={group.data.name}
            balanceCents={ledger.data.summary.balanceCents}
            isLate={ledger.data.summary.isLate}
            rows={ledger.data.rows}
            history={history.data}
            leases={leases.data}
            onOpen={open}
          />
        )}
      </div>
      {tenant.data && history.data && dismissed.data && (
        <LateFeeBar
          key={tenantId}
          tenantId={tenantId}
          rentMonths={history.data.months}
          rules={tenant.data.rules}
          dismissedMonths={dismissed.data}
          today={tenant.data.today}
        />
      )}
    </>
  )
}
