import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import ErrorSnackbar from '../components/ui/error-snackbar'
import { queryClient } from '../lib/react-query'

export default function AppProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorSnackbar>{children}</ErrorSnackbar>
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}
