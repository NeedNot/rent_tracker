import { DotsThreeIcon, PhoneIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import Button from '../../components/ui/button'
import ButtonLink from '../../components/ui/button-link'
import { useStatement } from '../../features/ledger/api/use-statement'
import StatementActions from '../../features/ledger/components/statement-actions'
import StatementMissing from '../../features/ledger/components/statement-missing'
import type { StatementSheet } from '../../features/ledger/types/statement-sheet'
import TenantLoading from '../../features/tenants/components/tenant-loading'
import TenantStatement from '../../features/tenants/components/tenant-statement'
import { phoneLink } from '../../utils/phone'

export default function TenantRoute() {
  const { tenantId = '' } = useParams()
  const { statement, tenant, failed } = useStatement(tenantId)
  const [openSheet, setOpenSheet] = useState<StatementSheet | null>(null)
  const backTo = tenant ? `/groups/${tenant.groupId}` : '/'

  if (tenant === null || failed.length > 0)
    return (
      <StatementMissing
        tenant={tenant}
        failed={failed}
        backTo={backTo}
        backLabel={tenant ? 'Back to group' : 'Back to groups'}
      />
    )

  return (
    <>
      <AppBar backTo={backTo}>
        {tenant?.phone && (
          <ButtonLink
            to={phoneLink(tenant.phone)}
            variant="icon"
            aria-label="Call"
          >
            <PhoneIcon weight="bold" />
          </ButtonLink>
        )}
        <Button
          variant="icon"
          aria-label="More"
          onClick={() => setOpenSheet({ name: 'more' })}
        >
          <DotsThreeIcon weight="bold" />
        </Button>
      </AppBar>
      <div className="px-4">
        {!statement ? (
          <TenantLoading />
        ) : (
          <TenantStatement
            // a note and a chosen month belong to their tenant
            key={tenantId}
            statement={statement}
            onOpen={setOpenSheet}
          />
        )}
      </div>
      {statement && (
        <StatementActions
          key={tenantId}
          statement={statement}
          openSheet={openSheet}
          onCloseSheet={() => setOpenSheet(null)}
        />
      )}
    </>
  )
}
