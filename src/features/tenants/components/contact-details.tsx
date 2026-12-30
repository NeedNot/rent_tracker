import Button from '../../../components/ui/button'
import DetailRow from '../../../components/ui/detail-row'
import RowList from '../../../components/ui/row-list'
import SectionHead from '../../../components/ui/section-head'
import { phoneLink } from '../../../utils/phone'

type ContactDetailsProps = {
  name: string
  email: string | null
  phone: string | null
  onEdit: () => void
}

export default function ContactDetails({
  name,
  email,
  phone,
  onEdit,
}: ContactDetailsProps) {
  return (
    <section className="flex flex-col gap-1">
      <SectionHead
        action={
          <Button
            variant="text"
            aria-label="Edit contact details"
            onClick={onEdit}
          >
            Edit
          </Button>
        }
      >
        Contact details
      </SectionHead>
      <RowList ruled render={<div />}>
        <DetailRow label="Name" value={name} />
        {email ? (
          <DetailRow
            label="Email"
            value={email}
            tone="link"
            render={<a href={`mailto:${email}`} />}
          />
        ) : (
          <DetailRow label="Email" value="None" />
        )}
        {phone ? (
          <DetailRow
            label="Phone"
            value={phone}
            tone="link"
            render={<a href={phoneLink(phone)} />}
          />
        ) : (
          <DetailRow label="Phone" value="None" />
        )}
      </RowList>
    </section>
  )
}
