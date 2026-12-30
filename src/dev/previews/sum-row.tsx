import RowList from '../../components/ui/row-list'
import SumRow from '../../components/ui/sum-row'
import Variant from '../variant'

export default function SumRowPreview() {
  return (
    <>
      <Variant name="Plain">
        <SumRow label="December rent" note="Due Dec 1" amount="$600" />
      </Variant>

      <Variant name="In">
        <SumRow
          tone="in"
          label="December rent"
          note="Due Dec 1"
          amount="$600"
        />
      </Variant>

      <Variant name="Late">
        <SumRow
          tone="late"
          label="December rent"
          note="Due Dec 1"
          amount="$600"
        />
      </Variant>

      <Variant name="Total">
        <SumRow
          tone="total"
          label="December rent"
          note="Due Dec 1"
          amount="$600"
        />
      </Variant>

      <Variant name="Without a note, as list items (Tenant)">
        <ul className="border-strong border-t-2">
          <SumRow render={<li />} label="December rent" amount="$600" />
          <SumRow render={<li />} label="Late fee" amount="$50" />
        </ul>
      </Variant>

      <Variant name="Long text, large amount">
        <RowList>
          <SumRow
            label="December rent for the garden apartment behind the schoolhouse"
            note="Due Dec 1, paid in three parts by Maximiliana Featherstonehaugh-Montgomery"
            amount="$1,111,550.75"
          />
          <SumRow
            tone="total"
            label="Still owed after every payment and credit this month"
            amount="$1,111,550.75"
          />
        </RowList>
      </Variant>
    </>
  )
}
