import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

const getGroups = async () => {
  const response = await client.api.groups.$get()
  if (!response.ok) {
    throw new Error(`Failed to fetch groups: ${response.status}`)
  }
  return response.json()
}

export const useGroups = () => {
  return useQuery({
    queryKey: ['groups'],
    queryFn: getGroups,
  })
}
