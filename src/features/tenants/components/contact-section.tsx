import type { ComponentProps } from 'react'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import { formatPhone } from '../../../utils/phone'
import type { ContactDraft } from '../types/contact-draft'

type ContactSectionProps = {
  id: string
  value: ContactDraft
  onChange: (value: ContactDraft) => void
}

export default function ContactSection({
  id,
  value,
  onChange,
}: ContactSectionProps) {
  const update = (changes: Partial<ContactDraft>) =>
    onChange({ ...value, ...changes })

  return (
    <FormSection id={id} title="Contact" hint="Optional">
      <ContactField
        label="Name"
        placeholder="e.g. Jane Doe"
        maxLength={64}
        value={value.name}
        onChange={(event) => update({ name: event.target.value })}
      />
      <ContactField
        label="Email"
        type="email"
        placeholder="name@example.com"
        maxLength={254}
        value={value.email}
        onChange={(event) => update({ email: event.target.value })}
      />
      <ContactField
        label="Phone"
        type="tel"
        placeholder="(555) 555-5555"
        pattern={String.raw`\(\d{3}\) \d{3}-\d{4}`}
        title="Enter a 10-digit phone number"
        value={value.phone}
        onChange={(event) => update({ phone: formatPhone(event.target.value) })}
      />
    </FormSection>
  )
}

type ContactFieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  label: string
}

function ContactField({ label, ...props }: ContactFieldProps) {
  return (
    <label className={`${formRowClassName} group flex flex-col gap-0.5`}>
      <span className="text-ink-muted group-focus-within:text-brand text-sm">
        {label}
      </span>
      <input
        autoComplete="off"
        className="placeholder:text-ink-muted/60 user-invalid:text-danger w-full min-w-0 bg-transparent font-semibold outline-none"
        {...props}
      />
    </label>
  )
}
