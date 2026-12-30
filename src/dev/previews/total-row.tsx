import ListTable from '../../components/ui/list-table'
import {
  owedWidth,
  paidWidth,
} from '../../features/tenants/components/tenant-columns'
import TenantRow from '../../features/tenants/components/tenant-row'
import TotalRow from '../../features/tenants/components/total-row'
import Variant from '../variant'

const tenant = (
  name: string,
  paid: number,
  balance: number,
  isLate = false,
) => ({
  id: 'preview',
  name,
  rentCents: 160000,
  startsOn: null,
  paidCents: paid * 100,
  balanceCents: balance * 100,
  isLate,
})

export default function TotalRowPreview() {
  return (
    <>
      <Variant name="Owed">
        <TotalRow label="Total" paidCents={800000} owedCents={275000} />
      </Variant>
      <Variant name="Settled">
        <TotalRow label="Total" paidCents={1140000} owedCents={0} />
      </Variant>
      <Variant name="Under the table, only people behind">
        <div>
          <ListTable
            title="Unit"
            amounts={[
              { label: 'Paid', width: paidWidth },
              { label: 'Owed', width: owedWidth },
            ]}
          >
            <li>
              <TenantRow
                unit="3B"
                today="2026-12-21"
                tenant={tenant('Dana Whitfield', 950, 650)}
              />
            </li>
            <li>
              <TenantRow
                unit="2B"
                today="2026-12-21"
                tenant={tenant('Tom Okafor', 900, 600)}
              />
            </li>
            <li>
              <TenantRow
                unit="1B"
                today="2026-12-21"
                tenant={tenant('Marcus Webb', 0, 1500, true)}
              />
            </li>
          </ListTable>
          <TotalRow label="Total shown" paidCents={185000} owedCents={275000} />
        </div>
      </Variant>
      <Variant name="Large amounts">
        <TotalRow
          label="Total shown"
          paidCents={111140050}
          owedCents={111065050}
        />
      </Variant>
    </>
  )
}
