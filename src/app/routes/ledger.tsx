import { useState } from 'react'
import { useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import Button from '../../components/ui/button'
import PageHeading from '../../components/ui/page-heading'
import { useStatement } from '../../features/ledger/api/use-statement'
import LedgerList from '../../features/ledger/components/ledger-list'
import LedgerLoading from '../../features/ledger/components/ledger-loading'
import StatementActions from '../../features/ledger/components/statement-actions'
import StatementMissing from '../../features/ledger/components/statement-missing'
import type { StatementSheet } from '../../features/ledger/types/statement-sheet'

const PAGE = 20

export default function LedgerRoute() {
  const { tenantId = '' } = useParams()
  const { statement, tenant, failed } = useStatement(tenantId)
  const [openSheet, setOpenSheet] = useState<StatementSheet | null>(null)
  const [count, setCount] = useState(PAGE)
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
          <LedgerLoading />
        ) : (
          <div className="flex flex-col gap-4.5">
            <PageHeading
              title="Ledger"
              line={`${statement.tenant.name}, ${statement.tenant.unit}`}
            />
            {statement.rows.length === 0 ? (
              <p>No payments or charges yet.</p>
            ) : (
              <LedgerList
                statement={statement}
                count={count}
                more={
                  <Button
                    variant="link"
                    className="mx-auto"
                    onClick={() => setCount(count + PAGE)}
                  >
                    Show earlier entries
                  </Button>
                }
                onOpenPayment={(id) => setOpenSheet({ name: 'payment', id })}
                className="gap-4"
              />
            )}
          </div>
        )}
      </div>
      {statement && (
        <StatementActions
          statement={statement}
          openSheet={openSheet}
          onCloseSheet={() => setOpenSheet(null)}
        />
      )}
    </>
  )
}
