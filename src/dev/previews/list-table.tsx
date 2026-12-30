import AmountCell from '../../components/ui/amount-cell'
import ListTable from '../../components/ui/list-table'
import Row from '../../components/ui/row'
import Variant from '../variant'

const amounts = [
  { label: 'Collected', width: 'min-w-20.5' },
  { label: 'Owed', width: 'min-w-19.5' },
]

export default function ListTablePreview() {
  return (
    <>
      <Variant name="Two amounts">
        <ListTable title="Group" amounts={amounts}>
          {['Maple Court', 'Harbor Row'].map((name) => (
            <li key={name}>
              <Row className="min-h-14">
                <span className="min-w-0 flex-1">{name}</span>
                <AmountCell width="min-w-20.5">$8,000</AmountCell>
                <AmountCell width="min-w-19.5">$0</AmountCell>
              </Row>
            </li>
          ))}
        </ListTable>
      </Variant>
      <Variant name="Long title, no rows">
        <ListTable
          title="Everyone who has ever rented a unit in this group of buildings"
          amounts={amounts}
        >
          {null}
        </ListTable>
      </Variant>
    </>
  )
}
