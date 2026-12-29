import CollectedBar from '../../features/groups/components/collected-bar'
import Variant from '../variant'

const variants = [
  { name: 'Share 100', collectedCents: 3149000, owedCents: 0 },
  { name: 'Share 99', collectedCents: 3117500, owedCents: 31500 },
  { name: 'Share 84', collectedCents: 2649000, owedCents: 510000 },
  { name: 'Share 70', collectedCents: 2204300, owedCents: 944700 },
  { name: 'Share 50', collectedCents: 1574500, owedCents: 1574500 },
  { name: 'Share 0', collectedCents: 0, owedCents: 3149000 },
  { name: 'Almost nothing owed', collectedCents: 123456789, owedCents: 1 },
  { name: 'Almost nothing collected', collectedCents: 1, owedCents: 123456789 },
  { name: 'Empty', collectedCents: 0, owedCents: 0 },
]

export default function CollectedBarPreview() {
  return (
    <>
      {variants.map(({ name, ...amounts }) => (
        <Variant key={name} name={name}>
          <CollectedBar {...amounts} />
        </Variant>
      ))}
    </>
  )
}
