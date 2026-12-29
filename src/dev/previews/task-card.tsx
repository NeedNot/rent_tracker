import { useState } from 'react'
import TaskCard from '../../features/tenants/components/task-card'
import type { UnpaidTenant } from '../../features/tenants/types/unpaid-tenant'
import Variant from '../variant'

const today = '2026-12-21'

const leo: UnpaidTenant = {
  id: 'leo',
  name: 'Leo Marsh',
  unit: 'Unit B',
  groupName: '1st Street Duplex',
  paidCents: 0,
  owedCents: 185000,
  dueOn: '2026-12-01',
}

const partPaid: UnpaidTenant = {
  ...leo,
  id: 'ana',
  name: 'Ana Ruiz',
  unit: 'Unit 4',
  groupName: 'Maple Court',
  paidCents: 45000,
  owedCents: 50000,
}

const dueToday: UnpaidTenant = {
  ...partPaid,
  id: 'sam',
  name: 'Sam Oduya',
  paidCents: 0,
  dueOn: today,
}

const long: UnpaidTenant = {
  id: 'long',
  name: 'Maximiliana Konstantinopolous-Vanderbilt',
  unit: 'Basement apartment 12B',
  groupName: 'The Old Harbor Street Cannery Lofts',
  paidCents: 1025050,
  owedCents: 1185050,
  dueOn: '2026-08-01',
}

const noop = () => {}

function Pile({ drop }: { drop?: boolean }) {
  const [pile, setPile] = useState([leo, partPaid, dueToday])
  const later = () =>
    setPile(([first, ...rest]) => (drop ? rest : [...rest, first]))

  return (
    <TaskCard
      tenant={pile[0]}
      today={today}
      behind={pile.length - 1}
      onPaid={noop}
      onLater={pile.length > 1 ? later : undefined}
    />
  )
}

export default function TaskCardPreview() {
  return (
    <>
      <Variant name="Two or more behind">
        <TaskCard
          tenant={leo}
          today={today}
          behind={4}
          onPaid={noop}
          onLater={noop}
        />
      </Variant>
      <Variant name="One behind, part paid">
        <TaskCard
          tenant={partPaid}
          today={today}
          behind={1}
          onPaid={noop}
          onLater={noop}
        />
      </Variant>
      <Variant name="Nobody behind, due today">
        <TaskCard tenant={dueToday} today={today} behind={0} onPaid={noop} />
      </Variant>
      <Variant name="Long name, large amounts">
        <TaskCard
          tenant={long}
          today={today}
          behind={2}
          onPaid={noop}
          onLater={noop}
        />
      </Variant>
      <Variant name="Short name, large amount">
        <TaskCard
          tenant={{ ...leo, id: 'big', owedCents: 1185050 }}
          today={today}
          behind={2}
          onPaid={noop}
          onLater={noop}
        />
      </Variant>
      <Variant name="Later goes round the pile">
        <Pile />
      </Variant>
      <Variant name="Later drops from the pile">
        <Pile drop />
      </Variant>
    </>
  )
}
