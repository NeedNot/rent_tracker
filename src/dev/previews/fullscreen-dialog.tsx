import { useState, type ReactNode } from 'react'
import Button from '../../components/ui/button'
import Field from '../../components/ui/field'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import Picker from '../../components/ui/picker'
import Variant from '../variant'

const days = [3, 5, 10].map((value) => ({ value, label: `${value} days` }))

type OpenerProps = {
  label: string
  children: (close: () => void) => ReactNode
}

function Opener({ label, children }: OpenerProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {open && children(() => setOpen(false))}
    </>
  )
}

function GroupFields() {
  const [name, setName] = useState('Birch Row')
  const [grace, setGrace] = useState(5)
  return (
    <>
      <Field label="Name" value={name} onValueChange={setName} />
      <Picker
        label="Days of grace"
        options={days}
        value={grace}
        onValueChange={setGrace}
      />
    </>
  )
}

export default function FullscreenDialogPreview() {
  return (
    <>
      <Variant name="With a field and a list">
        <Opener label="New group">
          {(close) => (
            <FullscreenDialog
              title="New group"
              description="You can change any of this later."
              onClose={close}
            >
              <div className="flex flex-col gap-5 px-4 pt-6">
                <GroupFields />
                <Button>Create group</Button>
              </div>
            </FullscreenDialog>
          )}
        </Opener>
      </Variant>
      <Variant name="No description">
        <Opener label="New tenant">
          {(close) => (
            <FullscreenDialog title="New tenant" onClose={close}>
              <p className="px-4 pt-6">Its fields go here.</p>
            </FullscreenDialog>
          )}
        </Opener>
      </Variant>
      <Variant name="Long texts, scrolls">
        <Opener label="Invite someone">
          {(close) => (
            <FullscreenDialog
              title="Invite someone to Bartholomew Featherstonehaugh Apartments"
              description="They can see every tenant, payment and late fee in this group, and record payments. You can take their access away whenever you want."
              onClose={close}
            >
              <div className="flex flex-col gap-10 px-4 pt-6">
                {Array.from({ length: 20 }, (_, index) => (
                  <p key={index}>Line {index + 1}</p>
                ))}
                <Button>Send invite</Button>
              </div>
            </FullscreenDialog>
          )}
        </Opener>
      </Variant>
    </>
  )
}
