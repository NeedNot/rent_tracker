import client from '../../../lib/api'

// only to undo adding it: any other payment is cancelled, and stays on the ledger
export const deletePayment = async (id: string) => {
  const response = await client.api.payments[':id'].$delete({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to delete payment: ${response.status}`)
  }
}
