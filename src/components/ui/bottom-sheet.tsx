import type { ReactNode } from 'react'
import { Drawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'

type BottomSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: string
  children: ReactNode
}

export default function BottomSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
}: BottomSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.VirtualKeyboardProvider>
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 min-h-dvh bg-black opacity-[calc(0.3*(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:opacity-0 data-swiping:duration-0 supports-[-webkit-touch-callout:none]:absolute" />
          <Drawer.Viewport className="fixed inset-0 flex items-end justify-center">
            <Drawer.Popup className="bg-canvas text-ink -mb-12 flex max-h-[calc(92dvh+3rem)] w-full max-w-xl [transform:translateY(var(--drawer-swipe-movement-y))] touch-auto flex-col overflow-hidden rounded-t-[28px] pt-3 pb-12 shadow-[0_-8px_32px] shadow-black/15 transition-transform duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] outline-none data-ending-style:[transform:translateY(calc(100%-3rem+2px))] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:[transform:translateY(calc(100%-3rem+2px))] data-swiping:select-none">
              <div
                aria-hidden
                className="bg-line mx-auto mb-4 h-1 w-10 shrink-0 rounded-full"
              />
              <Drawer.Content className="flex min-h-0 flex-col">
                <div className="mb-4 flex shrink-0 items-center justify-between px-5">
                  <div className="flex min-w-0 flex-col">
                    <Drawer.Title className="font-display truncate text-[22px] leading-8 font-semibold">
                      {title}
                    </Drawer.Title>
                    {subtitle && (
                      <Drawer.Description className="text-ink-muted truncate text-[13px]">
                        {subtitle}
                      </Drawer.Description>
                    )}
                  </div>
                  <Drawer.Close
                    aria-label="Close"
                    className="focus-visible:outline-brand -mr-2 flex size-11 items-center justify-center rounded-full focus-visible:outline-2 active:bg-black/5"
                  >
                    <X aria-hidden className="size-6" />
                  </Drawer.Close>
                </div>
                <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
                  {children}
                </div>
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.VirtualKeyboardProvider>
    </Drawer.Root>
  )
}
