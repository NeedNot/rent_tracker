import RowList from '../../../components/ui/row-list'
import Skeleton from '../../../components/ui/skeleton'
import SkeletonRow from '../../../components/ui/skeleton-row'

export default function LedgerLoading() {
  return (
    <div role="status" aria-label="Loading this ledger">
      <Skeleton className="h-12 w-40" />
      <Skeleton className="mt-2.5 mb-4.5 h-5.5 w-45" />
      <RowList ruled>
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonRow key={i} />
        ))}
      </RowList>
    </div>
  )
}
