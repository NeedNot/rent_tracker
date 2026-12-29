import Row from './row'
import Skeleton from './skeleton'

export default function SkeletonRow() {
  return (
    <Row render={<li />} aria-hidden className="min-h-15.5 gap-2.5">
      <Skeleton className="h-4 w-7 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.75">
        <Skeleton className="h-3.5 w-32.5 max-w-full" />
        <Skeleton className="h-2.5 w-17.5 max-w-full" />
      </div>
      <Skeleton className="h-3.5 w-15 shrink-0" />
    </Row>
  )
}
