import { useState } from 'react'
import { Outlet, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import RentLoading from '../../features/leases/components/rent-loading'
import RentOverview from '../../features/leases/components/rent-overview'
import { useStatement } from '../../features/ledger/api/use-statement'
import StatementActions from '../../features/ledger/components/statement-actions'
import StatementMissing from '../../features/ledger/components/statement-missing'
import {
  settleSheet,
  type StatementSheet,
} from '../../features/ledger/types/statement-sheet'
import type { EditLeasesContext } from './edit-leases'

export default function RentRoute() {
  const { tenantId = '' } = useParams()
  const { statement, tenant, failed } = useStatement(tenantId)
  // the first one is open
  const [sheets, setSheets] = useState<StatementSheet[]>([])
  const backTo = `/tenants/${tenantId}`

  if (tenant === null || failed.length > 0)
    return (
      <StatementMissing
        tenant={tenant}
        failed={failed}
        backTo={tenant === null ? '/' : backTo}
        backLabel="Back to tenant"
      />
    )

  return (
    <>
      <AppBar backTo={backTo} />
      <div className="px-4 pt-1">
        {!statement ? (
          <RentLoading />
        ) : (
          <RentOverview
            statement={statement}
            onSetUpRent={() => setSheets([{ name: 'setUpRent' }])}
          />
        )}
      </div>
      {statement && (
        <>
          <StatementActions
            key={tenantId}
            statement={statement}
            openSheet={sheets[0] ?? null}
            onOpenSheet={(sheet) =>
              setSheets((open) => (sheet ? [sheet] : open.slice(1)))
            }
            // adding a late fee is for the screens about what is owed
            asks={['remove']}
          />
          <Outlet
            context={
              {
                statement,
                onLooseEnds: (looseEnds) =>
                  setSheets(looseEnds.map(settleSheet)),
              } satisfies EditLeasesContext
            }
          />
        </>
      )}
    </>
  )
}
