import { fromHundredths, toHundredths } from '../../../utils/hundredths'

export const toDepositDraft = (depositCents: number | null) =>
  depositCents === null ? '' : fromHundredths(depositCents)

export const toDepositCents = (draft: string) =>
  draft ? toHundredths(draft) : null
