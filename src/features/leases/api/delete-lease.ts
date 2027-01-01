import client from '../../../lib/api'

export const deleteLease = async (id: string) => {
  const response = await client.api.leases[':id'].$delete({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to delete lease: ${response.status}`)
  }
}
