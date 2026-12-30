import { Link } from 'react-router'
import LinkRow from '../../components/ui/link-row'
import Variant from '../variant'

export default function LinkRowPreview() {
  return (
    <>
      <Variant name="Plain">
        <LinkRow
          label="Rent and lease"
          note="Lease ends Feb 28, 2027"
          value="$1,550"
        />
      </Variant>

      <Variant name="Danger">
        <LinkRow
          tone="danger"
          label="Rent and lease"
          note="Lease ends Feb 28, 2027"
          value="$1,550"
        />
      </Variant>

      <Variant name="As a link (Group)">
        <LinkRow
          render={<Link to="/dev/link-row" />}
          label="Past tenants"
          note="Owen Fields still owes $250"
          value="2"
        />
      </Variant>

      <Variant name="Without a note, a value or both">
        <div>
          <LinkRow label="Time zone" value="Chicago" />
          <LinkRow label="Edit contact" note="Name, email, phone" />
          <LinkRow label="Move to another group" />
          <LinkRow tone="danger" label="Archive tenant" />
        </div>
      </Variant>

      <Variant name="Long text, large amount">
        <div>
          <LinkRow
            label="Past tenants of the Old Schoolhouse Apartments"
            note="Maximiliana Featherstonehaugh-Montgomery still owes $12,250"
            value="$1,111,550"
          />
          <LinkRow
            label="Address"
            value="1412 North Wintergreen Boulevard, Building 4"
          />
          <LinkRow
            label="Email"
            value="maximiliana.featherstonehaugh@example.com"
          />
        </div>
      </Variant>
    </>
  )
}
