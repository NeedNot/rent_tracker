import type { ComponentProps } from 'react'
import Field, {
  FieldContent,
  FieldTitle,
  FieldGroup,
} from '../../../components/ui/field'
import CardSection from '../../../components/ui/card-section'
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
    <CardSection level={3} id={id} title="Contact" hint="Optional">
      <FieldGroup>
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
          onChange={(event) =>
            update({ phone: formatPhone(event.target.value) })
          }
        />
      </FieldGroup>
    </CardSection>
  )
}

type ContactFieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  label: string
}

function ContactField({ label, ...props }: ContactFieldProps) {
  return (
    <Field render={<label />} className="group">
      <FieldContent>
        <FieldTitle className="group-focus-within:text-brand">
          {label}
        </FieldTitle>
        <input
          autoComplete="off"
          className="placeholder:text-ink-muted/60 user-invalid:text-danger w-full min-w-0 bg-transparent font-semibold outline-none"
          {...props}
        />
      </FieldContent>
    </Field>
  )
}
