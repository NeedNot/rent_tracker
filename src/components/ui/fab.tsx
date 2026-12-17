import { Plus } from 'lucide-react'
import Button from './button'

type FabProps = {
  label: string
  onClick?: () => void
}

export default function Fab({ label, onClick }: FabProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 mx-auto flex max-w-xl justify-end px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <Button
        size="fab"
        onClick={onClick}
        className="pointer-events-auto shadow-lg shadow-black/20"
      >
        <Plus aria-hidden className="size-6" strokeWidth={2.4} />
        {label}
      </Button>
    </div>
  )
}
