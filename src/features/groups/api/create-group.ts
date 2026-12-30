// STUB: see UI_STUBS.md
import { useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import { useSave } from '../../../hooks/use-save'
import client from '../../../lib/api'

type CreateGroupInput = InferRequestType<
  typeof client.api.groups.$post
>['json'] & { address: string | null }

// the address isn't sent, because the API can't store one yet
const createGroup = async ({
  name,
  settings,
  defaultRules,
}: CreateGroupInput) => {
  const response = await client.api.groups.$post({
    json: { name, settings, defaultRules },
  })
  if (!response.ok) {
    throw new Error(`Failed to create group: ${response.status}`)
  }
  return response.json()
}

export const useCreateGroup = () => {
  const queryClient = useQueryClient()
  return useSave({
    mutationFn: createGroup,
    failure: {
      title: 'This group wasn’t created',
      reassurance: 'What you filled in is still here.',
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['groups'] }),
  })
}
