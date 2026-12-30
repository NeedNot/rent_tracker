import Stat from '../../components/ui/stat'
import StatGrid from '../../components/ui/stat-grid'
import StatSkeleton from '../../components/ui/stat-skeleton'
import Variant from '../variant'

export default function StatPreview() {
  return (
    <>
      <Variant name="Behind">
        <StatGrid>
          <Stat label="Collected" value="$8,000" size="lg" />
          <Stat label="Owed" value="$2,750" size="lg" late />
          <Stat label="Rent due" value="$10,650" />
          <Stat label="Late fees" value="$100 due" />
        </StatGrid>
      </Variant>
      <Variant name="No tenants yet">
        <StatGrid>
          <Stat label="Collected" value="$0" size="lg" />
          <Stat label="Owed" value="$0" size="lg" />
          <Stat label="Rent due" value="$0" />
          <Stat label="Late fees" value="$0" />
        </StatGrid>
      </Variant>
      <Variant name="Loading">
        <StatGrid>
          <StatSkeleton size="lg" />
          <StatSkeleton size="lg" />
          <StatSkeleton />
          <StatSkeleton />
        </StatGrid>
      </Variant>
      <Variant name="Small and late">
        <StatGrid>
          <Stat label="Rent due" value="$8,000" />
          <Stat label="Late fees" value="$8,000" late />
        </StatGrid>
      </Variant>
      <Variant name="Large amounts">
        <StatGrid>
          <Stat label="Collected" value="$1,234,567.89" size="lg" />
          <Stat label="Owed" value="$1,234,567.89" size="lg" late />
          <Stat label="Rent due" value="$1,234,567.89" />
          <Stat label="Late fees" value="$1,234,567.89 due" />
        </StatGrid>
      </Variant>
      <Variant name="One large amount, long label">
        <StatGrid>
          <Stat label="Collected" value="$1,234,567.89" size="lg" />
          <Stat label="Owed" value="$2,750" size="lg" late />
          <Stat label="Rent due, including last month" value="$12,345.67" />
          <Stat label="Late fees" value="$100 due" />
        </StatGrid>
      </Variant>
    </>
  )
}
