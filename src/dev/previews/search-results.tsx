import SearchResults from '../../components/ui/search-results'
import Variant from '../variant'

export default function SearchResultsPreview() {
  return (
    <>
      <Variant name="Found">
        <SearchResults
          query="ar"
          summary="2 units"
          isEmpty={false}
          onClear={() => {}}
        >
          <p>The table goes here</p>
        </SearchResults>
      </Variant>
      <Variant name="Nothing found">
        <SearchResults query="9C" summary="0 groups" isEmpty onClear={() => {}}>
          {null}
        </SearchResults>
      </Variant>
      <Variant name="Nothing found, with a hint">
        <SearchResults
          query="9C"
          summary="0 units"
          isEmpty
          hint="Try a unit like 3B or part of a name."
          onClear={() => {}}
        >
          {null}
        </SearchResults>
      </Variant>
    </>
  )
}
