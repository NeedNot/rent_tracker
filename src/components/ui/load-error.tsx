import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import Button from './button'
import PageMessage from './page-message'

type LoadErrorProps = {
  // the failed ones, which Try again fetches again
  queries: { isFetching: boolean; refetch: () => unknown }[]
  action?: ReactNode
}

export default function LoadError({ queries, action }: LoadErrorProps) {
  return (
    <PageMessage
      icon={<WarningCircleIcon weight="fill" className="text-danger" />}
      title="This didn’t load"
      actions={
        <>
          <Button
            disabled={queries.some((query) => query.isFetching)}
            onClick={() => queries.forEach((query) => query.refetch())}
          >
            Try again
          </Button>
          {action}
        </>
      }
    >
      Something went wrong on our side, not yours. Your records are safe.
    </PageMessage>
  )
}
