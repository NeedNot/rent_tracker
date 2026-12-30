import RowList from '../../../components/ui/row-list'
import Skeleton from '../../../components/ui/skeleton'
import SkeletonRow from '../../../components/ui/skeleton-row'
import StatGrid from '../../../components/ui/stat-grid'
import StatSkeleton from '../../../components/ui/stat-skeleton'

export default function GroupLoading() {
  return (
    <div role="status" aria-label="Loading this group">
      <Skeleton className="h-12 w-50" />
      <Skeleton className="mt-2.5 mb-5.5 h-5.5 w-40" />
      <StatGrid>
        <StatSkeleton size="lg" />
        <StatSkeleton size="lg" />
        <StatSkeleton />
        <StatSkeleton />
      </StatGrid>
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
