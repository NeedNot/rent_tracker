import { useEffect, useRef, type ReactNode } from 'react'
import { Drawer } from '@base-ui/react/drawer'
import { XIcon } from '@phosphor-icons/react'
import Button from './button'

type SheetProps = {
  title: string
  // what the sheet is about, such as the tenant's name
  description?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  // once it has slid away
  onClosed?: () => void
  children: ReactNode
}

export default function Sheet({
  title,
  description,
  open,
  onOpenChange,
  onClosed,
  children,
}: SheetProps) {
  const popup = useRef<HTMLDivElement>(null)

  // when its contents make place for others, the pressed button is gone
  useEffect(() => {
    popup.current?.focus()
    popup.current?.scrollTo(0, 0)
  }, [title])

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) onClosed?.()
      }}
    >
      {/* the same layer as FullscreenDialog, so a sheet opened inside one shows above it */}
      <Drawer.Portal className="fixed inset-x-0 top-0 z-20">
        <Drawer.Backdrop
          forceRender
          className="bg-scrim fixed inset-0 opacity-[calc(0.62*(1-var(--drawer-swipe-progress)))] transition-opacity duration-250 ease-out data-ending-style:opacity-0 data-ending-style:duration-150 data-swiping:duration-0 motion-reduce:transition-none starting:opacity-0"
        />
        {/* keeps the field someone types in above the phone's keyboard */}
        <Drawer.VirtualKeyboardProvider>
          <Drawer.Viewport className="fixed inset-0 flex items-end justify-center">
            {/* --bleed is spare white below the screen, for when the sheet is pulled up */}
            <Drawer.Popup
              ref={popup}
              // focusing a field would bring up the phone's keyboard
              initialFocus={popup}
              className="bg-page -mb-(--bleed) max-h-[calc(90dvh+var(--bleed))] w-full max-w-xl translate-y-(--drawer-swipe-movement-y) overflow-y-auto overscroll-contain px-4 pt-5 pb-[calc(--spacing(9)+env(safe-area-inset-bottom)+var(--bleed))] transition-transform duration-250 ease-out outline-none [--bleed:3rem] data-ending-style:translate-y-[calc(100%-var(--bleed))] data-ending-style:duration-150 data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none starting:translate-y-[calc(100%-var(--bleed))]"
            >
              <Drawer.Content className="flex flex-col gap-4.5">
                <div className="flex items-start gap-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <Drawer.Title className="type-title-md wrap-anywhere">
                      {title}
                    </Drawer.Title>
                    {description && (
                      <Drawer.Description className="text-secondary wrap-anywhere">
                        {description}
                      </Drawer.Description>
                    )}
                  </div>
                  <Drawer.Close
                    render={
                      <Button
                        variant="icon"
                        aria-label="Close"
                        className="-my-1 -mr-2.5 -ml-0.5"
                      >
                        <XIcon weight="bold" />
                      </Button>
                    }
                  />
                </div>
                {children}
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.VirtualKeyboardProvider>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
