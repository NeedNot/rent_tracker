import { useRef, useState } from 'react'

// Which fields to mark as wrong, and when: only after the first try to save. Then
// the first wrong one gets the focus. `found` lists the errors in the order of the fields.
export const useFieldErrors = <Key extends string>(
  found: Record<Key, string | undefined>,
) => {
  const [submitted, setSubmitted] = useState(false)
  const controls = useRef<Partial<Record<Key, HTMLElement | null>>>({})
  const errors: Partial<Record<Key, string>> = submitted ? found : {}

  // whether it can be saved
  const check = () => {
    setSubmitted(true)
    const wrong = (Object.keys(found) as Key[]).find((key) => found[key])
    if (wrong) controls.current[wrong]?.focus()
    return !wrong
  }

  return {
    errors,
    check,
    // the ref of a field: inputRef={control('name')}
    control: (key: Key) => (element: HTMLElement | null) => {
      controls.current[key] = element
    },
  }
}
