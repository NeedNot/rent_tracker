import {
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  type LucideIcon,
} from 'lucide-react'
import type { TenantContact } from '../../../../worker/db/schema'
import CardSection, {
  CardActionButton,
} from '../../../components/ui/card-section'
import { formatPhone } from '../../../utils/phone'
import Item, {
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemLabel,
  ItemTitle,
} from '../../../components/ui/item'

type ContactCardProps = {
  contact: TenantContact | null
  onEdit: () => void
}

export default function ContactCard({ contact, onEdit }: ContactCardProps) {
  const { name, email, phone } = contact ?? {}
  const isEmpty = !name && !email && !phone
  const digits = phone?.replace(/\D/g, '')

  return (
    <CardSection
      title="Contact"
      actions={
        <CardActionButton
          icon={isEmpty ? Plus : Pencil}
          label={isEmpty ? 'Add' : 'Edit'}
          ariaLabel={isEmpty ? 'Add contact' : 'Edit contact'}
          onClick={onEdit}
        />
      }
    >
      <ItemGroup>
        {isEmpty && (
          <Item render={<p />} className="text-ink-muted">
            No contact info yet.
          </Item>
        )}
        {name && <ContactRow label="Name" value={name} />}
        {email && (
          <ContactRow
            label="Email"
            value={email}
            actions={[
              {
                href: `mailto:${email}`,
                label: 'Email',
                icon: Mail,
              },
            ]}
          />
        )}
        {phone && (
          <ContactRow
            label="Phone"
            value={formatPhone(phone)}
            actions={[
              {
                href: `sms:${digits}`,
                label: 'Message',
                icon: MessageCircle,
              },
              {
                href: `tel:${digits}`,
                label: 'Call',
                icon: Phone,
              },
            ]}
          />
        )}
      </ItemGroup>
    </CardSection>
  )
}

type ContactAction = {
  href: string
  label: string
  icon: LucideIcon
}

type ContactRowProps = {
  label: string
  value: string
  actions?: ContactAction[]
}

function ContactRow({ label, value, actions = [] }: ContactRowProps) {
  return (
    <Item>
      <ItemContent>
        <ItemLabel>{label}</ItemLabel>
        <ItemTitle>{value}</ItemTitle>
      </ItemContent>
      {actions.length > 0 && (
        <ItemActions>
          {actions.map((action) => (
            <a
              key={action.label}
              href={action.href}
              aria-label={`${action.label} ${value}`}
              className="bg-brand/10 text-brand focus-visible:outline-brand flex size-10 shrink-0 items-center justify-center rounded-full transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95"
            >
              <action.icon aria-hidden className="size-5" />
            </a>
          ))}
        </ItemActions>
      )}
    </Item>
  )
}
