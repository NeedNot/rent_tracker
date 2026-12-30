import { Toast } from '@base-ui/react/toast'
import type { ReactNode } from 'react'
import { WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { failures, type FailureData } from '../../lib/error-snackbar'
import Button from './button'

// Something failed. There is one, around the whole app: useSave and showFailure fill it.
// A wrong answer in a form is not a failure, that is red text at its field.
export default function ErrorSnackbar({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider toastManager={failures} limit={1}>
      {children}
      <Toast.Portal>
        <Toast.Viewport
          aria-label="Errors"
          // above sheets and full-screen dialogs
          className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-xl"
        >
          <Snackbars />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function Snackbars() {
  const { toasts } = Toast.useToastManager<FailureData>()

  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      swipeDirection="down"
      className="bg-danger text-on-color absolute inset-x-0 bottom-0 flex translate-y-(--toast-swipe-movement-y) flex-col gap-0.5 px-4 pt-5 pb-[max(--spacing(8),env(safe-area-inset-bottom))] transition-transform duration-250 ease-out outline-none data-ending-style:translate-y-full data-ending-style:duration-150 data-limited:hidden data-starting-style:translate-y-full data-swiping:duration-0 motion-reduce:transition-none"
    >
      <div className="flex items-center gap-2">
        <WarningCircleIcon
          aria-hidden
          weight="fill"
          size={20}
          className="shrink-0"
        />
        <Toast.Title className="type-body-strong min-w-0 flex-1 wrap-anywhere" />
        {/* the 44px press area doesn't make the bar taller */}
        <Toast.Close
          render={
            <Button
              variant="icon-inverse"
              aria-label="Close"
              className="-m-2.5"
            >
              <XIcon weight="bold" />
            </Button>
          }
        />
      </div>
      <div className="flex items-end gap-4">
        <Toast.Description className="min-w-0 flex-1 wrap-anywhere" />
        {toast.data?.retry && (
          <Button
            variant="link-inverse"
            loading={toast.data.retrying}
            onClick={toast.data.retry}
            className="-my-2.75 shrink-0"
          >
            Try again
          </Button>
        )}
      </div>
    </Toast.Root>
  ))
}
