import ButtonLink from '../../../components/ui/button-link'
import Headline from '../../../components/ui/headline'
import RowList from '../../../components/ui/row-list'
import SectionHead from '../../../components/ui/section-head'
import StepRow from '../../../components/ui/step-row'
import { formatCents } from '../../../utils/currency'

export default function FirstGroup() {
  return (
    <div className="flex flex-col gap-7">
      <Headline amount={formatCents(0)}>
        collected. Add the first place you rent out and this page starts keeping
        score.
      </Headline>
      <ButtonLink to="/groups/new" preventScrollReset>
        Create a group
      </ButtonLink>
      <section className="flex flex-col gap-1">
        <SectionHead>How it works</SectionHead>
        <RowList render={<ol />} ruled>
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
      </section>
    </div>
  )
}
