import { cn } from '../../lib/utils'

type SkeletonProps = {
  className?: string
}

export default function Skeleton({ className }: SkeletonProps) {
  return <span aria-hidden className={cn('bg-muted block', className)} />
}
