import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

const getLeases = async (tenantId: string) => {
  const response = await client.api.leases.$get({ query: { tenantId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch leases: ${response.status}`)
  }
  return response.json()
}

export const useLeases = (tenantId: string) => {
  return useQuery({
    queryKey: ['leases', { tenantId }],
    queryFn: () => getLeases(tenantId),
  })
}
