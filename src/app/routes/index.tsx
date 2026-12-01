import SummaryCard from '../../features/home/components/summary-card'

export default function IndexRoute() {
  return (
    <SummaryCard
      groupsTotal={[{ name: 'Group 1', total: 100 }]}
      numberLate={10}
      outstanding={400}
    />
  )
}
