import ButtonLink from '../../../components/ui/button-link'

type FirstTenantProps = {
  groupId: string
}

export default function FirstTenant({ groupId }: FirstTenantProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <p className="type-body-lg">
        Add the first tenant to start the statement.
      </p>
      <ButtonLink to={`/groups/${groupId}/tenants/new`} preventScrollReset>
        Add a tenant
      </ButtonLink>
    </div>
  )
}
