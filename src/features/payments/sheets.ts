import { createBottomSheetHandle } from '../../components/ui/bottom-sheet-handle'

export type PaymentRef = {
  tenantId: string
  paymentId: string
}

// one sheet per step of the payment flow, mounted once by PaymentSheets, opened from any payment row
export const paymentDetailSheet = createBottomSheetHandle<PaymentRef>()
