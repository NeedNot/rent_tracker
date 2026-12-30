import Button from '../../components/ui/button'
import SectionHead from '../../components/ui/section-head'
import Variant from '../variant'

export default function SectionHeadPreview() {
  return (
    <>
      <Variant name="Default">
        <SectionHead>Contact details</SectionHead>
      </Variant>
      <Variant name="With an action">
        <SectionHead action={<Button variant="text">Edit</Button>}>
          Contact details
        </SectionHead>
      </Variant>
      <Variant name="Long title">
        <SectionHead action={<Button variant="text">Change</Button>}>
          12 unpaid tenants across Maple Court and Harbor Row
        </SectionHead>
      </Variant>
    </>
  )
}
