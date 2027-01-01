import { useEffect, useState } from 'react'
import { hideFailure, showFailure } from '../../../lib/error-snackbar'
import type { StatementSheet } from '../types/statement-sheet'
import { useStatement } from './use-statement'

const failure = { title: 'Record payment didn’t open' }
const recordPayment: StatementSheet = { name: 'recordPayment' }

// Records a payment on a screen that isn't about that tenant: the tenant's statement
// loads first, then the sheet opens.
export const usePaidTenant = () => {
  const [{ tenantId, sheet }, setChosen] = useState<{
    tenantId: string
    sheet: StatementSheet | null
  }>({ tenantId: '', sheet: null })
  const { statement, failed } = useStatement(tenantId)
  const open = sheet !== null
  const hasFailed = failed.length > 0
  const retry = () => failed.forEach((query) => query.refetch())

  useEffect(() => {
    if (open && hasFailed) showFailure(failure, retry)
    if (statement) hideFailure(failure)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- once each time it fails
  }, [open, hasFailed, statement])

  useEffect(() => () => void hideFailure(failure), [])

  return {
    opening: open && !statement && !hasFailed,
    open: (id: string) => {
      setChosen({ tenantId: id, sheet: recordPayment })
      if (id === tenantId) retry()
    },
    // for StatementActions
    actions: statement && {
      statement,
      openSheet: sheet,
      onOpenSheet: (sheet: StatementSheet | null) =>
        setChosen({ tenantId, sheet }),
    },
  }
}
