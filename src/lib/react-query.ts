import { MutationCache, QueryClient } from '@tanstack/react-query'
import { hideFailure, showFailure, type Failure } from './error-snackbar'

declare module '@tanstack/react-query' {
  interface Register {
    // set by useSave
    mutationMeta: { failure?: Failure; canRetry?: boolean }
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (_error, input, _result, mutation) => {
      const { failure, canRetry } = mutation.meta ?? {}
      if (!failure) return
      showFailure(
        failure,
        // its failure ends up here again
        canRetry
          ? () => void mutation.execute(input).catch(() => {})
          : undefined,
      )
    },
    onSuccess: (_data, _input, _result, mutation) => {
      if (mutation.meta?.failure) hideFailure(mutation.meta.failure)
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
})
