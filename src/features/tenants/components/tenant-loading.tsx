import RowList from '../../../components/ui/row-list'
import Skeleton from '../../../components/ui/skeleton'
import SkeletonRow from '../../../components/ui/skeleton-row'

export default function TenantLoading() {
  return (
    <div role="status" aria-label="Loading this tenant">
      <Skeleton className="h-6 w-55" />
      <Skeleton className="mt-5 h-19 w-45" />
      <Skeleton className="mt-5 h-5.5 w-70" />
      <div className="mt-4.5 grid grid-cols-2 gap-2.5">
        <Skeleton className="h-13.5" />
        <Skeleton className="h-13.5" />
      </div>
      <Skeleton className="mt-9.5 mb-3 h-7 w-40" />
      <div className="border-strong grid grid-cols-4 gap-px border-t-2 bg-(--border-color-subtle) pb-px">
        {Array.from({ length: 12 }, (_, i) => (
          <Skeleton key={i} className="h-23.5" />
        ))}
      </div>
      <RowList ruled className="mt-8">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </RowList>
    </div>
  )
}
