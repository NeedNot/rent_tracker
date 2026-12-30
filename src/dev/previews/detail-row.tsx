import DetailRow from '../../components/ui/detail-row'
import Variant from '../variant'

export default function DetailRowPreview() {
  return (
    <>
      <Variant name="Plain">
        <DetailRow label="Phone" value="(312) 555-0142" />
      </Variant>

      <Variant name="Link">
        <DetailRow
          tone="link"
          label="Phone"
          value="(312) 555-0142"
          render={<a href="tel:+13125550142" />}
        />
      </Variant>

      <Variant name="Long">
        <DetailRow
          tone="long"
          label="Note"
          value="First half. The rest comes once the new job pays on the 15th. Dana asked for a receipt by email."
        />
      </Variant>

      <Variant name="Just added (Tenant)">
        <div>
          <DetailRow label="Name" value="Maya Brooks" />
          <DetailRow label="Email" value="None" />
          <DetailRow label="Phone" value="None" />
        </div>
      </Variant>

      <Variant name="Long text">
        <div>
          <DetailRow
            tone="link"
            label="Email"
            value="maximiliana.featherstonehaugh-montgomery@example.com"
            render={<a href="mailto:maximiliana@example.com" />}
          />
          <DetailRow
            label="Late fee"
            value="$1,111,550.75 after 31 days of grace"
          />
        </div>
      </Variant>
    </>
  )
}
