import { useState } from 'react'
import Button from '../../components/ui/button'
import DiscardSheet from '../../components/ui/discard-sheet'
import Variant from '../variant'

export default function DiscardSheetPreview() {
  const [open, setOpen] = useState(false)
  return (
    <Variant name="Leaving a form that was filled in">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Leave
      </Button>
      <DiscardSheet
        title="Discard this group?"
        open={open}
        onKeep={() => setOpen(false)}
        onDiscard={() => setOpen(false)}
      />
    </Variant>
  )
}
