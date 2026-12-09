import { Plus } from 'lucide-react'

type FabProps = {
  label: string
  onClick?: () => void
}

export default function Fab({ label, onClick }: FabProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 mx-auto flex max-w-xl justify-end px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <button
        type="button"
        onClick={onClick}
        className="bg-brand focus-visible:outline-brand pointer-events-auto flex h-14 items-center gap-2 rounded-2xl pr-5 pl-4 font-semibold text-white shadow-lg shadow-black/20 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95"
      >
        <Plus aria-hidden className="size-6" strokeWidth={2.4} />
        {label}
      </button>
    </div>
  )
}
