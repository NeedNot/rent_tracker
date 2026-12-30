import AppBar from '../../../components/ui/app-bar'
import ButtonLink from '../../../components/ui/button-link'
import LoadError from '../../../components/ui/load-error'
import NotFound from '../../../components/ui/not-found'
import type { useStatement } from '../api/use-statement'

type StatementMissingProps = Pick<
  ReturnType<typeof useStatement>,
  'tenant' | 'failed'
> & {
  backTo: string
  backLabel: string
}

// instead of a screen about a tenant that couldn't load, or doesn't exist
export default function StatementMissing({
  tenant,
  failed,
  backTo,
  backLabel,
}: StatementMissingProps) {
  return (
    <>
      <AppBar backTo={backTo} />
      <div className="px-4 pt-12">
        {tenant === null ? (
          <NotFound />
        ) : (
          <LoadError
            queries={failed}
            action={
              <ButtonLink to={backTo} variant="outline">
                {backLabel}
              </ButtonLink>
            }
          />
        )}
      </div>
    </>
  )
}
