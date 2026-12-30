import { useState, type ReactNode } from 'react'
import { Select } from '@base-ui/react/select'
import Button from '../../components/ui/button'
import FieldFrame from '../../components/ui/field-frame'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import Variant from '../variant'

const days = ['3 days', '5 days', '10 days']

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

export default function FullscreenDialogPreview() {
  return (
    <>
      <Variant name="With a field and a select that opens above it">
        <Opener label="New group">
          {(close) => (
            <FullscreenDialog
              title="New group"
              description="You can change any of this later."
              onClose={close}
            >
              <div className="flex flex-col gap-5 px-4 pt-6">
                <FieldFrame variant="line" className="h-11">
                  <input
                    aria-label="Name"
                    defaultValue="Birch Row"
                    className="type-body-strong w-full"
                  />
                </FieldFrame>
                <Select.Root defaultValue="5 days">
                  <FieldFrame
                    variant="line"
                    render={<Select.Trigger aria-label="Days of grace" />}
                    className="type-body-strong h-11"
                  >
                    <Select.Value />
                  </FieldFrame>
                  <Select.Portal>
                    <Select.Positioner alignItemWithTrigger={false}>
                      <Select.Popup className="bg-page border-strong w-(--anchor-width) border">
                        {days.map((day) => (
                          <Select.Item
                            key={day}
                            value={day}
                            className="data-highlighted:bg-muted p-3"
                          >
                            <Select.ItemText>{day}</Select.ItemText>
                          </Select.Item>
                        ))}
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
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
