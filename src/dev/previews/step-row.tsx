import RowList from '../../components/ui/row-list'
import StepRow from '../../components/ui/step-row'
import Variant from '../variant'

export default function StepRowPreview() {
  return (
    <>
      <Variant name="One step">
        <RowList ruled render={<ol />}>
          <StepRow number={1}>Tap the Share button in Safari.</StepRow>
        </RowList>
      </Variant>

      <Variant name="How it works">
        <RowList ruled render={<ol />}>
          <StepRow number={1}>
            Create a group for a building, a street or anything you manage
            together.
          </StepRow>
          <StepRow number={2}>
            Add each tenant with their rent and due day.
          </StepRow>
          <StepRow number={3}>
            Record payments. Who owes what works itself out.
          </StepRow>
        </RowList>
      </Variant>

      <Variant name="Two-digit number, unbroken text">
        <RowList ruled render={<ol />}>
          <StepRow number={12}>
            Open
            https://renttracker.example.com/settings/notifications/homescreen
          </StepRow>
        </RowList>
      </Variant>
    </>
  )
}
