import Row from './row'
import Skeleton from './skeleton'

export default function SkeletonRow() {
  return (
    <Row render={<li />} aria-hidden className="min-h-15.5 gap-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-1.75">
        <Skeleton className="h-3.5 w-32.5 max-w-full" />
        <Skeleton className="h-2.5 w-17.5 max-w-full" />
      </div>
      <div className="flex shrink-0 gap-10.25">
        <Skeleton className="h-3.5 w-12" />
        <Skeleton className="h-3.5 w-13" />
      </div>
    </Row>
  )
}
