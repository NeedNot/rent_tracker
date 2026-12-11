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
      <div className="rounded-card border-line bg-surface divide-line-subtle divide-y overflow-hidden border">
        {isEmpty && (
          <p className="text-ink-muted px-4 py-4">No contact info yet.</p>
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
      </div>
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
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-ink-muted text-sm">{label}</span>
        <span className="truncate font-semibold">{value}</span>
      </div>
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
    </div>
  )
}
