import Button from '../../../components/ui/button'
import PageHeading from '../../../components/ui/page-heading'

type RentNotSetUpProps = {
  // "Maya Brooks, 3A at Maple Court"
  tenant: string
  onSetUp: () => void
}

export default function RentNotSetUp({ tenant, onSetUp }: RentNotSetUpProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeading title="Rent and lease" line={tenant} />
      <div className="flex flex-col gap-3.5">
        <p className="type-body-lg">
          Nothing is being charged yet. Set up the rent and the first month
          appears on the statement.
        </p>
        <Button onClick={onSetUp}>Set up rent</Button>
      </div>
    </div>
  )
}
