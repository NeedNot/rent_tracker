import PaymentDetailSheet from './payment-detail-sheet'

// the payment flow's sheets, mounted once so a row unmounting mid-flow doesn't close them
export default function PaymentSheets() {
  return <PaymentDetailSheet />
}
