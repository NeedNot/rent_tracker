import RowList from '../../components/ui/row-list'
import Skeleton from '../../components/ui/skeleton'
import SkeletonRow from '../../components/ui/skeleton-row'
import Variant from '../variant'

export default function SkeletonPreview() {
  return (
    <>
      <Variant name="Block">
        <Skeleton className="h-3.5 w-32.5" />
      </Variant>
      <Variant name="Skeleton Row">
        <RowList>
          <SkeletonRow />
        </RowList>
      </Variant>
      <Variant name="Loading list">
        <RowList ruled aria-busy aria-label="Loading">
          {Array.from({ length: 6 }, (_, i) => (
            <SkeletonRow key={i} />
          ))}
        </RowList>
      </Variant>
    </>
  )
}
