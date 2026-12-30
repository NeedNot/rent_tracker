import { useRef, useState, type ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import { useBlocker } from 'react-router'
import Button from './button'
import DiscardSheet from './discard-sheet'

type FullscreenDialogProps = {
  title: string
  description?: string
  onClose: () => void
  // asked before closing; pass it once there is something to lose
  discardQuestion?: string
  children: ReactNode
}

export default function FullscreenDialog({
  title,
  description,
  onClose,
  discardQuestion,
  children,
}: FullscreenDialogProps) {
  const [open, setOpen] = useState(true)
  const [asking, setAsking] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  // the browser's Back button; only while open, so that onClose can go back itself
  const back = useBlocker(
    ({ historyAction }) =>
      open && discardQuestion !== undefined && historyAction === 'POP',
  )

  const stopAsking = () => {
    setAsking(false)
    if (back.state === 'blocked') back.reset()
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && discardQuestion !== undefined) setAsking(true)
        else setOpen(isOpen)
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) onClose()
      }}
      disablePointerDismissal
    >
      {/* Popups opened inside land in this portal. The z-index is here so they show above the dialog,
          and it is fixed so that focusing them doesn't scroll the page behind. */}
      <Dialog.Portal className="fixed inset-x-0 top-0 z-20">
        <Dialog.Popup
          ref={popup}
          // focusing a field would bring up the phone's keyboard
          initialFocus={popup}
          className="bg-page fixed inset-0 overflow-y-auto overscroll-contain transition-transform duration-250 ease-out outline-none data-ending-style:translate-y-full data-ending-style:duration-150 motion-reduce:transition-none starting:translate-y-full"
        >
          <div className="mx-auto max-w-xl pt-[calc(--spacing(3)+env(safe-area-inset-top))] pb-[calc(--spacing(9)+env(safe-area-inset-bottom))]">
            <div className="px-1.5">
              <Dialog.Close
                render={
                  <Button variant="icon" aria-label="Close">
                    <XIcon weight="bold" />
                  </Button>
                }
              />
            </div>
            <div className="flex flex-col gap-2.5 px-4 pt-1">
              <Dialog.Title
                render={<h1 />}
                className="type-title-lg wrap-anywhere"
              >
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="text-secondary wrap-anywhere">
                  {description}
                </Dialog.Description>
              )}
            </div>
            {children}
          </div>
          <DiscardSheet
            title={discardQuestion ?? ''}
            open={asking || back.state === 'blocked'}
            onKeep={stopAsking}
            onDiscard={() => {
              stopAsking()
              setOpen(false)
            }}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
