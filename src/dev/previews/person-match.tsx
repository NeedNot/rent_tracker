import RowList from '../../components/ui/row-list'
import PersonMatch from '../../features/tenants/components/person-match'
import Variant from '../variant'

const dana = {
  id: 'dana',
  name: 'Dana Whitfield',
  unit: '3B',
  groupName: 'Maple Court',
  balanceCents: 0,
}

export default function PersonMatchPreview() {
  return (
    <>
      <Variant name="Paid">
        <RowList>
          <PersonMatch {...dana} />
        </RowList>
      </Variant>

      <Variant name="Owes">
        <RowList>
          <PersonMatch {...dana} balanceCents={65000} />
        </RowList>
      </Variant>

      <Variant name="Credit">
        <RowList>
          <PersonMatch {...dana} balanceCents={-20000} />
        </RowList>
      </Variant>

      <Variant name="Long name, large amount">
        <RowList>
          <PersonMatch
            {...dana}
            name="Maximiliana Alexandra Featherstonehaugh-Vanderbilt"
            unit="Basement rear"
            groupName="The Old Schoolhouse Apartments on Wintergreen Boulevard"
            balanceCents={11065050}
          />
        </RowList>
      </Variant>
    </>
  )
}
