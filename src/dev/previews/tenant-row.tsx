import TenantRow from '../../features/tenants/components/tenant-row'
import Variant from '../variant'

const tenant = (
  name: string,
  paid: number,
  balance: number,
  isLate = false,
) => ({
  id: 'preview',
  name,
  rentCents: 160000 as number | null,
  paidCents: paid * 100,
  balanceCents: balance * 100,
  isLate,
})

export default function TenantRowPreview() {
  return (
    <>
      <Variant name="Paid">
        <TenantRow unit="4A" tenant={tenant('Jun Park', 1600, 0)} />
      </Variant>
      <Variant name="Part paid">
        <TenantRow unit="3B" tenant={tenant('Dana Whitfield', 950, 650)} />
      </Variant>
      <Variant name="Late">
        <TenantRow unit="1B" tenant={tenant('Marcus Webb', 0, 1500, true)} />
      </Variant>
      <Variant name="Due">
        <TenantRow unit="1B" tenant={tenant('Marcus Webb', 0, 1500)} />
      </Variant>
      <Variant name="Paid ahead">
        <TenantRow unit="4B" tenant={tenant('Elena Sorokina', 3500, -1900)} />
      </Variant>
      <Variant name="No rent set">
        <TenantRow
          unit="3A"
          tenant={{ ...tenant('Maya Brooks', 0, 0), rentCents: null }}
        />
      </Variant>
      <Variant name="Long units, long names, large amounts">
        <div>
          <TenantRow unit="Sunset" tenant={tenant('Jun Park', 1600, 0)} />
          <TenantRow unit="G12" tenant={tenant('Rosa Delgado', 1450, 0)} />
          <TenantRow
            unit="Upper"
            tenant={tenant('Alexandria Featherstonehaugh', 950.25, 650.5)}
          />
          <TenantRow
            unit="Garage apartment"
            tenant={tenant('Tom Okafor', 111400.5, 110650.5, true)}
          />
        </div>
      </Variant>
    </>
  )
}
