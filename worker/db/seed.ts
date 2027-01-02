import { ana, devAccounts, jordan, sam } from '../../shared/dev-accounts.ts'
import { prefixedId, type IdPrefix } from './id.ts'
import type { Db } from './index.ts'
import {
  accounts,
  charges,
  groups,
  leases,
  members,
  payments,
  tenants,
  type PaymentMethod,
  type PaymentStatus,
  type TenantRules,
} from './schema.ts'

// Months count from the sample's newest one: 0 is that month, -1 the one before.

type SamplePayment = {
  day: number
  dollars: number
  method?: PaymentMethod
  note?: string
  status?: PaymentStatus
}

type SampleTenant = {
  unit: string
  name: string
  email?: string
  phone?: string
  note?: string
  deposit?: number
  // one lease since month -11, unless there are leases below
  rent?: number
  dueDay?: number
  leases?: { from: number; to?: number; rent: number; dueDay?: number }[]
  // the full rent comes in on this day, or on the due day
  paysOn?: number
  // payments of the months that went differently
  except?: Record<number, SamplePayment[]>
  lateFees?: { month: number; day: number; cancelled?: boolean }[]
}

type SampleGroup = {
  name: string
  owner: string
  managers?: { account: string; joined: number; removed?: number }[]
  tenants: SampleTenant[]
}

const samples: SampleGroup[] = [
  {
    name: 'Maple Court',
    owner: sam.id,
    managers: [
      { account: ana.id, joined: -11 },
      { account: jordan.id, joined: -4 },
    ],
    tenants: [
      {
        unit: '4A',
        name: 'Jun Park',
        email: 'jun.park@example.com',
        phone: '(312) 555-0161',
        deposit: 1600,
        rent: 1600,
        except: {
          [-2]: [
            { day: 1, dollars: 1600 },
            { day: 30, dollars: 1600 },
          ],
          [-1]: [{ day: 28, dollars: 1600 }],
          0: [],
        },
      },
      {
        unit: '4B',
        name: 'Elena Sorokina',
        deposit: 1600,
        rent: 1600,
        paysOn: 2,
      },
      {
        unit: '3B',
        name: 'Dana Whitfield',
        email: 'dana.whitfield@example.com',
        phone: '(312) 555-0142',
        note: 'Prefers a text before a call. Spare key is in the office.',
        deposit: 1550,
        leases: [
          { from: -18, to: -12, rent: 1475, dueDay: 5 },
          { from: -11, to: 2, rent: 1550 },
        ],
        except: {
          [-11]: [{ day: 2, dollars: 1550 }],
          [-9]: [{ day: 3, dollars: 1550 }],
          [-8]: [{ day: 9, dollars: 1600 }],
          [-6]: [{ day: 2, dollars: 1550 }],
          [-4]: [
            {
              day: 7,
              dollars: 1550,
              method: 'check',
              note: '1038',
              status: 'bounced',
            },
            { day: 12, dollars: 1550 },
          ],
          [-2]: [{ day: 2, dollars: 1550 }],
          [-1]: [{ day: 4, dollars: 1550, method: 'check', note: '1042' }],
          0: [
            { day: 5, dollars: 950 },
            { day: 8, dollars: 950, status: 'cancelled' },
          ],
        },
        lateFees: [
          { month: -8, day: 7 },
          { month: -4, day: 8, cancelled: true },
          { month: 0, day: 6 },
        ],
      },
      { unit: '3A', name: 'Maya Brooks' },
      { unit: '2A', name: 'Priya Nair', rent: 1500 },
      {
        unit: '2B',
        name: 'Tom Okafor',
        phone: '(312) 555-0118',
        rent: 1500,
        paysOn: 3,
        except: { 0: [{ day: 4, dollars: 900, method: 'cash' }] },
      },
      {
        unit: '1A',
        name: 'Rosa Delgado',
        phone: '(312) 555-0133',
        deposit: 1450,
        rent: 1450,
        except: {
          0: [{ day: 1, dollars: 3350, method: 'check', note: '218' }],
        },
      },
      {
        unit: '1B',
        name: 'Marcus Webb',
        rent: 1500,
        paysOn: 2,
        except: { 0: [] },
      },
    ],
  },
  {
    name: 'Harbor Row',
    owner: sam.id,
    tenants: [
      { unit: '6', name: 'Ingrid Solberg', rent: 1900 },
      { unit: '4', name: 'Hannah Weiss', rent: 1900 },
      { unit: '3', name: 'Kofi Mensah', rent: 1900 },
      { unit: '2', name: 'Yuki Tanaka', rent: 1900 },
      { unit: '1', name: 'Grace Lindqvist', rent: 1900 },
      {
        unit: '5',
        name: 'Mateo Cruz',
        rent: 1900,
        except: {
          0: [
            { day: 1, dollars: 1900 },
            { day: 20, dollars: 950 },
          ],
        },
      },
    ],
  },
  {
    name: '1st Street Duplex',
    owner: ana.id,
    managers: [
      { account: sam.id, joined: -11 },
      { account: jordan.id, joined: -4 },
    ],
    tenants: [
      { unit: 'A', name: 'Amira Saleh', rent: 1850 },
      {
        unit: 'B',
        name: 'Leo Marsh',
        phone: '(312) 555-0190',
        deposit: 1850,
        rent: 1850,
        except: { 0: [] },
      },
    ],
  },
  {
    name: 'Alder House',
    owner: sam.id,
    tenants: [
      {
        unit: '4',
        name: 'Ruth Okafor',
        rent: 1300,
        dueDay: 5,
        except: { 0: [{ day: 7, dollars: 800 }] },
      },
      { unit: '3', name: 'Ben Castellano', rent: 1300, dueDay: 5 },
      { unit: '2', name: 'Sofia Reyes', rent: 1300, dueDay: 5 },
      { unit: '1', name: 'Walter Quinn', rent: 1300, dueDay: 5 },
    ],
  },
  {
    name: 'Pine Garages',
    owner: sam.id,
    tenants: [
      { unit: 'G4', name: 'Isaac Romero', rent: 180 },
      { unit: 'G3', name: 'Carla Jensen', rent: 180 },
      { unit: 'G1', name: 'Peter Novak', rent: 180 },
    ],
  },
  {
    name: 'Oak Lane Triplex',
    owner: ana.id,
    managers: [{ account: sam.id, joined: -11, removed: -1 }],
    tenants: [
      { unit: '1', name: 'Nora Lindholm', rent: 1400 },
      { unit: '2', name: 'Felix Ortega', rent: 1400 },
      { unit: '3', name: 'Iris Chen', rent: 1400, except: { 0: [] } },
    ],
  },
  {
    name: 'Birch Row',
    owner: jordan.id,
    tenants: [
      { unit: '17', name: 'Gus Hartman', rent: 1700 },
      { unit: '19', name: 'Lena Fischer', rent: 1700, paysOn: 2 },
    ],
  },
]

const rules: TenantRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
}

// the same ids after every reset, so an open page keeps working
const sampleId = (prefix: IdPrefix, name: string) =>
  `${prefix}_${name.replaceAll(' ', '').slice(0, 12).padEnd(12, '0')}`

// the day in that month, or the month's last day if it's shorter
const calendarFrom = (newest: Date) => (month: number, day: number) => {
  const at = (offset: number, date: number) =>
    new Date(
      Date.UTC(
        newest.getUTCFullYear(),
        newest.getUTCMonth() + month + offset,
        date,
      ),
    )
  const lastDay = at(1, 0).getUTCDate()
  return at(0, Math.min(day, lastDay)).toISOString().slice(0, 10)
}

// fills an empty database; today is YYYY-MM-DD
export const seed = async (db: Db, today: string) => {
  // the newest month is one where unpaid rent is already late
  const newest = new Date(today)
  newest.setUTCDate(newest.getUTCDate() - (rules.gracePeriodDays + 1))
  const dayOf = calendarFrom(newest)
  const noon = (month: number, day: number) => `${dayOf(month, day)}T12:00:00Z`

  const sampleTenants = samples.flatMap((group) =>
    group.tenants.map((tenant) => {
      const { rent, dueDay } = tenant
      const terms =
        tenant.leases ??
        (rent === undefined ? [] : [{ from: -11, to: undefined, rent, dueDay }])
      return {
        ...tenant,
        id: sampleId('ten', tenant.name),
        groupId: sampleId('grp', group.name),
        leases: terms.map(({ from, to, rent, dueDay = 1 }) => ({
          from,
          to,
          rent,
          dueDay,
        })),
      }
    }),
  )

  const paymentsOf = ({
    id,
    leases,
    paysOn,
    except = {},
  }: (typeof sampleTenants)[number]) =>
    leases.flatMap(({ from, to, rent, dueDay }) =>
      Array.from(
        { length: Math.min(to ?? 0, 0) - from + 1 },
        (_, i) => from + i,
      )
        .flatMap((month) =>
          (except[month] ?? [{ day: paysOn ?? dueDay, dollars: rent }]).map(
            (payment) => ({ month, ...payment }),
          ),
        )
        .map(({ month, day, dollars, method = 'zelle', note, status }) => ({
          id: prefixedId('pay')(),
          tenantId: id,
          amountCents: dollars * 100,
          paidOn: dayOf(month, day),
          method,
          note,
          status,
          createdAt: noon(month, day),
        })),
    )

  const rows = {
    groups: samples.map(({ name, owner }, i) => ({
      id: sampleId('grp', name),
      ownerId: owner,
      name,
      settings: { timeZone: 'America/Chicago' },
      defaultRules: rules,
      createdAt: noon(-18, i + 1),
    })),
    members: samples.flatMap(({ name, managers = [] }) =>
      managers.map(({ account, joined, removed }) => ({
        groupId: sampleId('grp', name),
        accountId: account,
        joinedAt: noon(joined, 1),
        removedAt: removed === undefined ? null : noon(removed, 1),
      })),
    ),
    tenants: sampleTenants.map(
      ({ id, groupId, unit, name, email, phone, note, deposit }) => ({
        id,
        groupId,
        name: unit,
        contact: { name, email, phone },
        rules,
        notes: note,
        depositCents: deposit && deposit * 100,
      }),
    ),
    leases: sampleTenants.flatMap(({ id, leases }) =>
      leases.map(({ from, to, rent, dueDay }) => ({
        id: prefixedId('lse')(),
        tenantId: id,
        rentCents: rent * 100,
        dueDay,
        firstDay: dayOf(from, 1),
        lastDay: to === undefined ? null : dayOf(to, 31),
      })),
    ),
    payments: sampleTenants
      .flatMap(paymentsOf)
      .filter(({ paidOn }) => paidOn <= today),
    charges: sampleTenants
      .flatMap(({ id, lateFees = [] }) =>
        lateFees.map(({ month, day, cancelled }) => ({
          id: prefixedId('chg')(),
          tenantId: id,
          type: 'lateFee' as const,
          amountCents: rules.lateFeeAmount,
          chargedOn: dayOf(month, day),
          forMonth: dayOf(month, 1).slice(0, 7),
          cancelled,
          createdAt: noon(month, day),
        })),
      )
      .filter(({ chargedOn }) => chargedOn <= today),
  }

  // one row at a time, because D1 takes at most 100 values per statement
  await db.batch([
    db.insert(accounts).values(devAccounts),
    ...rows.groups.map((row) => db.insert(groups).values(row)),
    ...rows.members.map((row) => db.insert(members).values(row)),
    ...rows.tenants.map((row) => db.insert(tenants).values(row)),
    ...rows.leases.map((row) => db.insert(leases).values(row)),
    ...rows.payments.map((row) => db.insert(payments).values(row)),
    ...rows.charges.map((row) => db.insert(charges).values(row)),
  ])
}
