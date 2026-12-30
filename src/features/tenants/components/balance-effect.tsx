import type { BalanceEffect as Effect } from '../types/balance-words'

// what the button under it will do to the balance
export default function BalanceEffect({ effect }: { effect: Effect }) {
  const [before, amount, after] = effect
  return (
    <p>
      {before}
      <strong className="type-body-strong">{amount}</strong>
      {after}
    </p>
  )
}
