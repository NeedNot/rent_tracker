import {
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  type LucideIcon,
} from 'lucide-react'
import { useId } from 'react'
import type { TenantContact } from '../../../../worker/db/schema'
import { formatPhone } from '../../../utils/phone'

type ContactCardProps = {
  contact: TenantContact | null
  onEdit: () => void
}

export default function ContactCard({ contact, onEdit }: ContactCardProps) {
  const { name, email, phone } = contact ?? {}
  const isEmpty = !name && !email && !phone
  const digits = phone?.replace(/\D/g, '')
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2
          id={titleId}
          className="text-ink-muted text-xs font-semibold tracking-[0.8px] uppercase"
        >
          Contact
        </h2>
        <button
          type="button"
          onClick={onEdit}
          aria-label={isEmpty ? 'Add contact' : 'Edit contact'}
          className="text-brand focus-visible:outline-brand -my-2 -mr-2 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
        >
          {isEmpty ? (
            <Plus aria-hidden className="size-4" strokeWidth={2.2} />
          ) : (
            <Pencil aria-hidden className="size-4" strokeWidth={2.2} />
          )}
          {isEmpty ? 'Add' : 'Edit'}
        </button>
      </div>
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
    </section>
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
