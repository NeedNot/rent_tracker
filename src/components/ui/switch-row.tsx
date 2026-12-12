import { formRowClassName } from './form-section'
import Switch from './switch'

type SwitchRowProps = {
  label: string
  note?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export default function SwitchRow({
  label,
  note,
  checked,
  onCheckedChange,
}: SwitchRowProps) {
  return (
    <label className={`${formRowClassName} flex items-center gap-3`}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium">{label}</span>
        {note && <span className="text-ink-muted text-[13px]">{note}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  )
}
