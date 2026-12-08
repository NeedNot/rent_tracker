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
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        {label}
      </button>
    </div>
  )
}
