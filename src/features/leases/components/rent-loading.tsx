import Skeleton from '../../../components/ui/skeleton'

export default function RentLoading() {
  return (
    <div role="status" aria-label="Loading the rent">
      <Skeleton className="h-6 w-55" />
      <Skeleton className="mt-5 h-19 w-65" />
      <Skeleton className="mt-5 h-5.5 w-70" />
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <Skeleton className="h-13.5" />
        <Skeleton className="h-13.5" />
      </div>
      <Skeleton className="mt-9.5 mb-3 h-7 w-40" />
      <div className="border-strong flex flex-col gap-4 border-t-2 pt-4">
        <Skeleton className="h-4.5 w-45" />
        <Skeleton className="h-17" />
        <Skeleton className="h-4.5 w-45" />
      </div>
    </div>
  )
}
