import { skipToken, useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

// null when there is no such group for you
const getGroup = async (id: string) => {
  const response = await client.api.groups[':groupId'].$get({
    param: { groupId: id },
  })
  // someone who was removed gets 403
  if ([403, 404].includes(response.status)) return null
  if (!response.ok) {
    throw new Error(`Failed to fetch group: ${response.status}`)
  }
  return response.json()
}

// waits until the id is known
export const useGroup = (id: string | undefined) => {
  return useQuery({
    queryKey: ['groups', id],
    queryFn: id === undefined ? skipToken : () => getGroup(id),
  })
}
