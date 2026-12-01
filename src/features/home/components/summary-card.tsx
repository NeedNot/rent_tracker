type SummaryCardProps = {
  outstanding: number
  numberLate: number
  groupsTotal: {
    name: string
    total: number
  }[]
}

export default function SummaryCard({
  outstanding,
  numberLate,
  groupsTotal,
}: SummaryCardProps) {
  return (
    <div>
      <div>Outstanding across 3 groups</div>
      <div>${outstanding}</div>
      <div className="flex">
        {groupsTotal.map((group) => (
          <span key={group.name}>{group.name}</span>
        ))}
        <span>{numberLate} late</span>
      </div>
    </div>
  )
}
