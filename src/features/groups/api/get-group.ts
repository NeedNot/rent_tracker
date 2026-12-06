import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

const getGroup = async (id: string) => {
  const response = await client.api.groups[':id'].$get({ param: { id } })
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
