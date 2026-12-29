import Button from '../../components/ui/button'
import NothingFound from '../../components/ui/nothing-found'
import Variant from '../variant'

export default function NothingFoundPreview() {
  return (
    <>
      <Variant name="Search">
        <NothingFound
          title="Nothing matches “9C”."
          action={<Button variant="text">Clear search</Button>}
        >
          Try a unit number like 3B or part of a name.
        </NothingFound>
      </Variant>
      <Variant name="Long query">
        <NothingFound
          title="Nothing matches “Bartholomew-Featherstonehaugh-Villanueva”."
          action={<Button variant="text">Clear search</Button>}
        >
          Try a unit number like 3B or part of a name.
        </NothingFound>
      </Variant>
      <Variant name="Title only">
        <NothingFound title="Nothing matches “9C”." />
      </Variant>
    </>
  )
}
