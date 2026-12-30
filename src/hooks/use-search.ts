import { useEffect, useRef, useState } from 'react'

// Search over a list on its own screen. While it is active, hide whatever is
// above the field.
export function useSearch() {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const query = text.trim()
  const isSearching = query !== ''

  // what is above the field disappears, and the results start at the top
  useEffect(() => {
    if (isSearching) window.scrollTo(0, 0)
  }, [isSearching])

  // the button that clears disappears with the results
  const clear = () => {
    setText('')
    inputRef.current?.focus()
  }

  return {
    query,
    isSearching,
    clear,
    field: { inputRef, value: text, onValueChange: setText },
  }
}
