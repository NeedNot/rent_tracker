// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'

export type GroupDetails = {
  address: string | null
}

const details: GroupDetails = { address: '412 Maple Ave' }

const getGroupDetails = async () => details

export const useGroupDetails = (id: string) => {
  return useQuery({
    queryKey: ['groups', id, 'details'],
    queryFn: getGroupDetails,
  })
}
