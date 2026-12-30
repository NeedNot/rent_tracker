import { Link } from 'react-router'
import LinkRow from '../../../components/ui/link-row'

type PastTenantsLinkProps = {
  groupId: string
  count: number
}

export default function PastTenantsLink({
  groupId,
  count,
}: PastTenantsLinkProps) {
  return (
    <div className="border-subtle border-t">
      <LinkRow
        render={<Link to={`/groups/${groupId}/past-tenants`} />}
        label="Past tenants"
        value={String(count)}
      />
    </div>
  )
}
