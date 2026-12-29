import RowList from '../../../components/ui/row-list'
import Skeleton from '../../../components/ui/skeleton'
import SkeletonRow from '../../../components/ui/skeleton-row'

export default function GroupsLoading() {
  return (
    <div role="status" aria-label="Loading your groups">
      <Skeleton className="h-23 w-66" />
      <Skeleton className="mt-3.5 h-12" />
      <Skeleton className="mt-4.5 h-5" />
      <RowList ruled className="mt-8">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </RowList>
    </div>
  )
}
