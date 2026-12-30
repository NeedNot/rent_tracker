import { useEffect } from 'react'
import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { hideFailure, type Failure } from '../lib/error-snackbar'

export type SaveFailure = {
  // what the error snackbar says when it doesn't work
  failure: Failure
  // offers Try again there, for a save without a form that has its own button
  canRetry?: boolean
}

export type SaveOptions<Data, Input> = SaveFailure &
  Omit<UseMutationOptions<Data, Error, Input>, 'meta' | 'networkMode'>

// a mutation that tells the user when it fails
export const useSave = <Data, Input = void>({
  failure,
  canRetry = false,
  ...options
}: SaveOptions<Data, Input>) => {
  const { title } = failure

  // the message goes away with the form it is about
  useEffect(
    () => () => {
      if (!canRetry) hideFailure({ title })
    },
    [canRetry, title],
  )

  return useMutation({
    ...options,
    // fail right away when offline, instead of waiting for a connection
    networkMode: 'always',
    // the mutation cache in lib/react-query.ts reads it
    meta: { failure, canRetry },
  })
}
