import SectionHead from '../../components/ui/section-head'
import Variant from '../variant'

export default function SectionHeadPreview() {
  return (
    <>
      <Variant name="Default">
        <SectionHead>Contact details</SectionHead>
      </Variant>
      <Variant name="Long title">
        <SectionHead>
          12 unpaid tenants across Maple Court and Harbor Row
        </SectionHead>
      </Variant>
    </>
  )
}
