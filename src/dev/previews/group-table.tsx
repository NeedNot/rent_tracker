import GroupTable from '../../features/groups/components/group-table'
import Variant from '../variant'

const group = (
  id: string,
  name: string,
  unitCount: number,
  vacantCount: number,
  collected: number,
  owed: number,
) => ({
  id,
  name,
  unitCount,
  vacantCount,
  collectedCents: collected * 100,
  owedCents: owed * 100,
})

export default function GroupTablePreview() {
  return (
    <>
      <Variant name="Groups">
        <GroupTable
          groups={[
            group('maple', 'Maple Court', 8, 1, 8000, 2750),
            group('harbor', 'Harbor Row', 6, 0, 11400, 0),
            group('duplex', '1st Street Duplex', 2, 0, 1850, 1850),
            group('alder', 'Alder House', 4, 0, 4700, 500),
            group('pine', 'Pine Garages', 4, 1, 540, 0),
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
              12,
              111400,
              10650.5,
            ),
            group(
              'word',
              'Llanfairpwllgwyngyllgogerychwyrndrobwll',
              1,
              0,
              1111400.5,
              110650.5,
            ),
            group('one', 'Cottage', 1, 1, 0, 0),
          ]}
        />
      </Variant>
      <Variant name="Empty">
        <GroupTable groups={[]} />
      </Variant>
    </>
  )
}
