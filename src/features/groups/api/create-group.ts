import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

type CreateGroupInput = InferRequestType<typeof client.api.groups.$post>['json']

const createGroup = async (input: CreateGroupInput) => {
  const response = await client.api.groups.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to create group: ${response.status}`)
  }
  return response.json()
}

export const useCreateGroup = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups'] }),
  })
}
