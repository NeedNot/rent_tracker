import { Drawer } from '@base-ui/react/drawer'
import Button from './button'
import Sheet from './sheet'

type DiscardSheetProps = {
  title: string
  // what discarding does
  text?: string
  open: boolean
  onKeep: () => void
  onDiscard: () => void
}

export default function DiscardSheet({
  title,
  text = 'What you filled in will be lost.',
  open,
  onKeep,
  onDiscard,
}: DiscardSheetProps) {
  return (
    <Sheet
      title={title}
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onKeep()
      }}
    >
      {/* read out together with the title */}
      <Drawer.Description>{text}</Drawer.Description>
      <div className="flex flex-col gap-2.5">
        <Button onClick={onKeep}>Keep editing</Button>
        <Button variant="outline" onClick={onDiscard}>
          Discard
        </Button>
      </div>
    </Sheet>
  )
}
