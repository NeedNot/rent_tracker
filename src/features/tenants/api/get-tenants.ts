import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

const getTenants = async (groupId: string) => {
  const response = await client.api.tenants.$get({ query: { groupId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch tenants: ${response.status}`)
  }
  return response.json()
}

export const useTenants = (groupId: string) => {
  return useQuery({
    queryKey: ['tenants', { groupId }],
    queryFn: () => getTenants(groupId),
  })
}
