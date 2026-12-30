import { Toast } from '@base-ui/react/toast'

export type Failure = {
  // what didn't happen: "This payment wasn’t saved"
  title: string
  // what is safe: "Nothing changed on the statement."
  reassurance?: string
}

export type FailureData = {
  retry?: () => void
  retrying: boolean
}

// ErrorSnackbar shows what is in here. One failure per title.
export const failures = Toast.createToastManager<FailureData>()

export const showFailure = (
  { title, reassurance }: Failure,
  retry?: () => void,
) =>
  failures.add({
    id: title,
    title,
    description: [
      navigator.onLine
        ? 'Something went wrong on our side.'
        : 'You’re offline.',
      reassurance,
    ]
      .filter(Boolean)
      .join(' '),
    priority: 'high',
    // stays until it is closed or the retry works
    timeout: 0,
    data: {
      retry:
        retry &&
        (() => {
          failures.update(title, { data: { retry, retrying: true } })
          retry()
        }),
      retrying: false,
    },
  })

export const hideFailure = ({ title }: Failure) => failures.close(title)
