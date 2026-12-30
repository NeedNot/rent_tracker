import { Toast } from '@base-ui/react/toast'

// whether the error snackbar is there
export const useHasFailure = () =>
  Toast.useToastManager().toasts.some(
    ({ transitionStatus }) => transitionStatus !== 'ending',
  )
