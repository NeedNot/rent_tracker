import AmountCell from '../../components/ui/amount-cell'
import Variant from '../variant'

export default function AmountCellPreview() {
  return (
    <>
      <Variant name="Two columns">
        <div className="flex">
          <span className="min-w-0 flex-1">Maple Court</span>
          <AmountCell width="min-w-19">$950</AmountCell>
          <AmountCell width="min-w-23" className="text-late">
            $650
          </AmountCell>
        </div>
      </Variant>
      <Variant name="Amounts wider than their columns">
        <div className="flex">
          <span className="min-w-0 flex-1">Maple Court on Birch</span>
          <AmountCell width="min-w-19">$123,456.78</AmountCell>
          <AmountCell width="min-w-23" className="text-late">
            $1,234,567.89
          </AmountCell>
        </div>
      </Variant>
    </>
  )
}
