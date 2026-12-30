import { cn } from '../../lib/utils'
import Skeleton from './skeleton'

type StatSkeletonProps = {
  size?: 'lg' | 'md'
}

// as tall as the Stat it stands in for
export default function StatSkeleton({ size = 'md' }: StatSkeletonProps) {
  const isLarge = size === 'lg'
  return (
    <div aria-hidden className="py-3">
      <div
        className={cn(
          'flex flex-col justify-center gap-2',
          isLarge ? 'h-14' : 'h-12',
        )}
      >
        <Skeleton className="h-3.5 w-14" />
        <Skeleton className={isLarge ? 'h-7.5 w-25' : 'h-5.5 w-21'} />
      </div>
    </div>
  )
}
