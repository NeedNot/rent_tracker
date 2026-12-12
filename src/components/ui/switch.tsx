import { Switch as BaseSwitch } from '@base-ui/react/switch'

type SwitchProps = {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export default function Switch({ checked, onCheckedChange }: SwitchProps) {
  return (
    <BaseSwitch.Root
      checked={checked}
      onCheckedChange={(next) => onCheckedChange(next)}
      className="bg-line data-checked:bg-brand focus-visible:outline-brand flex h-8 w-13 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <BaseSwitch.Thumb className="size-7 rounded-full bg-white shadow-sm transition-transform duration-200 data-checked:translate-x-5" />
    </BaseSwitch.Root>
  )
}
