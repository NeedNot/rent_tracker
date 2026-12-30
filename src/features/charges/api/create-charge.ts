import type { InferRequestType } from 'hono/client'
import type { SaveFailure } from '../../../hooks/use-save'
import client from '../../../lib/api'
import { useLedgerSave } from '../../ledger/api/use-ledger-save'

type CreateChargeInput = Omit<
  InferRequestType<typeof client.api.charges.$post>['json'],
  'tenantId'
>

export const createCharge = async (
  tenantId: string,
  charge: CreateChargeInput,
) => {
  const response = await client.api.charges.$post({
    json: { tenantId, ...charge },
  })
  if (!response.ok) {
    throw new Error(`Failed to add charge: ${response.status}`)
  }
  return response.json()
}

export const useCreateCharge = (tenantId: string, onFailure: SaveFailure) =>
  useLedgerSave(tenantId, {
    ...onFailure,
    mutationFn: (charge: CreateChargeInput) => createCharge(tenantId, charge),
  })
