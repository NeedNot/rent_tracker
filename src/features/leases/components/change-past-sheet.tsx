import { Drawer } from '@base-ui/react/drawer'
import Button from '../../../components/ui/button'
import Sheet from '../../../components/ui/sheet'

type ChangePastSheetProps = {
  open: boolean
  saving: boolean
  onSave: () => void
  onKeepEditing: () => void
}

export default function ChangePastSheet({
  open,
  saving,
  onSave,
  onKeepEditing,
}: ChangePastSheetProps) {
  return (
    <Sheet
      title="Change past months?"
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !saving) onKeepEditing()
      }}
    >
      {/* read out together with the title */}
      <Drawer.Description>The balance may change too.</Drawer.Description>
      <div className="flex flex-col gap-2.5">
        <Button loading={saving} onClick={onSave}>
          Save changes
        </Button>
        <Button variant="outline" disabled={saving} onClick={onKeepEditing}>
          Keep editing
        </Button>
      </div>
    </Sheet>
  )
}
