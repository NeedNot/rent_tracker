import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'

const getTenant = async (id: string) => {
  const response = await client.api.tenants[':id'].$get({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to fetch tenant: ${response.status}`)
  }
  return response.json()
}

export const useTenant = (id: string) => {
  return useQuery({
    queryKey: ['tenants', id],
    queryFn: () => getTenant(id),
  })
}
