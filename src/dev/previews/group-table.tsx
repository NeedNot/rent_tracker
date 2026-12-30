import GroupTable from '../../features/groups/components/group-table'
import Variant from '../variant'

const group = (
  id: string,
  name: string,
  unitCount: number,
  collected: number,
  owed: number,
) => ({
  id,
  name,
  unitCount,
  collectedCents: collected * 100,
  owedCents: owed * 100,
})

export default function GroupTablePreview() {
  return (
    <>
      <Variant name="Groups">
        <GroupTable
          groups={[
            group('maple', 'Maple Court', 7, 8000, 2750),
            group('harbor', 'Harbor Row', 6, 11400, 0),
            group('duplex', '1st Street Duplex', 2, 1850, 1850),
            group('alder', 'Alder House', 4, 4700, 500),
            group('pine', 'Pine Garages', 3, 540, 0),
          ]}
        />
      </Variant>
      <Variant name="Long name, large amounts, one unit">
        <GroupTable
          groups={[
            group(
              'school',
              'The Old Schoolhouse Apartments on Wintergreen Boulevard',
              128,
              111400,
              10650.5,
            ),
            group(
              'word',
              'Llanfairpwllgwyngyllgogerychwyrndrobwll',
              1,
              1111400.5,
              110650.5,
            ),
            group('one', 'Cottage', 1, 0, 0),
          ]}
        />
      </Variant>
      <Variant name="Empty">
        <GroupTable groups={[]} />
      </Variant>
    </>
  )
}
