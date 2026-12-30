import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

// null when there is no such group
const getGroup = async (id: string) => {
  const response = await client.api.groups[':id'].$get({ param: { id } })
  // a mistyped id gets 400
  if ([400, 404].includes(response.status)) return null
  if (!response.ok) {
    throw new Error(`Failed to fetch group: ${response.status}`)
  }
  return response.json()
}

export const useGroup = (id: string) => {
  return useQuery({
    queryKey: ['groups', id],
    queryFn: () => getGroup(id),
  })
}
