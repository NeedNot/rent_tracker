import type { ComponentProps } from 'react'
import BigAmount from '../../../components/ui/big-amount'

type TenantAmountProps = ComponentProps<typeof BigAmount> & {
  name: string
  unit: string
  groupName: string
  // about the amount
  sentence: string
}

// the top of a screen about one tenant: who it is, and the amount it is about
export default function TenantAmount({
  name,
  unit,
  groupName,
  sentence,
  ...amount
}: TenantAmountProps) {
  return (
    <div>
      <h1 className="type-body-lg wrap-anywhere">
        <strong className="type-body-lg-strong">{name}</strong>, {unit} at{' '}
        {groupName}
      </h1>
      <div className="pt-2.5 pb-3.5">
        <BigAmount {...amount} />
      </div>
      <p>{sentence}</p>
    </div>
  )
}
