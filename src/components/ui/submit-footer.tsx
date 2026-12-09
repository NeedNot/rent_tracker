type SubmitFooterProps = {
  label: string
  pendingLabel: string
  hint: string
  error?: string
  pending: boolean
}

export default function SubmitFooter({
  label,
  pendingLabel,
  hint,
  error,
  pending,
}: SubmitFooterProps) {
  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <p role="alert" className="text-danger text-center text-[13px]">
          {error}
        </p>
      ) : (
        <p className="text-ink-muted text-center text-[13px]">{hint}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="bg-brand focus-visible:outline-brand h-14 rounded-full text-lg font-semibold text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? pendingLabel : label}
      </button>
    </div>
  )
}
