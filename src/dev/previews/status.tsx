import Status from '../../components/ui/status'
import Variant from '../variant'

export default function StatusPreview() {
  return (
    <>
      <Variant name="Paid">
        <Status status="paid">Paid</Status>
        <Status status="paid">Paid late, on the 9th</Status>
        <Status status="paid">Paid ahead</Status>
      </Variant>
      <Variant name="Part paid">
        <Status status="part">Part paid</Status>
      </Variant>
      <Variant name="Late">
        <Status status="late">Late</Status>
      </Variant>
      <Variant name="Due">
        <Status status="due">Due now, late from Jan 7</Status>
      </Variant>
      <Variant name="Upcoming">
        <Status status="upcoming">Upcoming</Status>
      </Variant>
      <Variant name="No rent">
        <Status status="none">No rent</Status>
      </Variant>
      <Variant name="Bounced">
        <Status status="bounced">Bounced</Status>
      </Variant>
      <Variant name="Long text, in a narrow space">
        <div className="w-40">
          <Status status="due">Due now, late from September 27, 2027</Status>
        </div>
      </Variant>
    </>
  )
}
