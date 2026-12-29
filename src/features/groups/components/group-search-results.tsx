import Button from '../../../components/ui/button'
import NothingFound from '../../../components/ui/nothing-found'
import { formatCount } from '../../../utils/format-count'
import type { GroupRowProps } from './group-row'
import GroupTable from './group-table'

type GroupSearchResultsProps = {
  query: string
  groups: GroupRowProps[]
  onClear: () => void
}

export default function GroupSearchResults({
  query,
  groups,
  onClear,
}: GroupSearchResultsProps) {
  if (groups.length === 0)
    return (
      <NothingFound
        title={`Nothing matches “${query}”.`}
        action={
          <Button variant="text" onClick={onClear}>
            Clear search
          </Button>
        }
      />
    )

  const count = formatCount(groups.length, 'group')

  return (
    <>
      <p role="status" className="sr-only">
        {count}
      </p>
      <GroupTable title={count} groups={groups} />
    </>
  )
}
