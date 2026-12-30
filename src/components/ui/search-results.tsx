import type { ReactNode } from 'react'
import Button from './button'
import NothingFound from './nothing-found'

type SearchResultsProps = {
  query: string
  // how many were found, in words: "2 units"
  summary: string
  isEmpty: boolean
  // what to try when nothing matches
  hint?: ReactNode
  onClear: () => void
  children: ReactNode
}

export default function SearchResults({
  query,
  summary,
  isEmpty,
  hint,
  onClear,
  children,
}: SearchResultsProps) {
  if (isEmpty)
    return (
      <NothingFound
        title={`Nothing matches “${query}”.`}
        action={
          <Button variant="text" onClick={onClear}>
            Clear search
          </Button>
        }
      >
        {hint}
      </NothingFound>
    )

  return (
    <>
      <p role="status" className="sr-only">
        {summary}
      </p>
      {children}
    </>
  )
}
