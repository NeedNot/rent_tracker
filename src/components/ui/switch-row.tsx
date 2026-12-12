import Field, { FieldContent, FieldDescription } from './field'
import Switch from './switch'

type SwitchRowProps = {
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export default function SwitchRow({
  label,
  description,
  checked,
  onCheckedChange,
}: SwitchRowProps) {
  return (
    <Field render={<label />}>
      <FieldContent>
        <span className="font-medium">{label}</span>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FieldContent>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  )
}
