import Headline from '../../components/ui/headline'
import Variant from '../variant'

const amounts = [
  '$99,999',
  '$100,000',
  '$9,999.99',
  '$26,490.50',
  '$126,490',
  '$126,490.50',
  '$1,126,490',
  '$555,555.55',
  '$99,999,999.99',
]

export default function HeadlinePreview() {
  return (
    <>
      <Variant name="Behind">
        <Headline amount="$26,490">
          collected of $31,490 rent.{' '}
          <strong className="type-body-lg-strong text-late">
            $5,100 is owed
          </strong>{' '}
          by 5 tenants, including $100 in late fees.
        </Headline>
      </Variant>
      <Variant name="First time">
        <Headline amount="$0">
          collected. Add the first place you rent out and this page starts
          keeping score.
        </Headline>
      </Variant>
      {amounts.map((amount) => (
        <Variant key={amount} name={amount}>
          <Headline amount={amount}>
            collected. Every tenant has paid December rent.
          </Headline>
        </Variant>
      ))}
    </>
  )
}
