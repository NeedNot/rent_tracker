import BigAmount from '../../components/ui/big-amount'
import Variant from '../variant'

export default function BigAmountPreview() {
  return (
    <>
      <Variant name="Settled">
        <BigAmount amount="$0" />
      </Variant>
      <Variant name="Late">
        <BigAmount amount="$650" late />
      </Variant>
      <Variant name="With a word after it">
        <BigAmount amount="$1,900" suffix="credit" />
      </Variant>
      <Variant name="Long amounts">
        <BigAmount amount="$126,490.50" late />
        <BigAmount amount="$126,490.50" suffix="credit" />
      </Variant>
    </>
  )
}
