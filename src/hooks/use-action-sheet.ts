import { useRef, useState } from 'react'

// A sheet that saves something. It stays until it is clear whether that worked, slides
// away, and only then reports what came out of it.
export const useActionSheet = <Result>(
  saving: boolean,
  onClosed: (result?: Result) => void,
) => {
  const [open, setOpen] = useState(true)
  const result = useRef<Result>(undefined)

  return {
    sheet: {
      open,
      onOpenChange: (isOpen: boolean) => {
        if (!saving) setOpen(isOpen)
      },
      onClosed: () => onClosed(result.current),
    },
    close: (outcome?: Result) => {
      result.current = outcome
      setOpen(false)
    },
  }
}
