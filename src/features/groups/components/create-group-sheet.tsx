import { useId, useState, type FormEvent, type ReactNode } from 'react'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SegmentedControl from '../../../components/ui/segmented-control'
import Stepper from '../../../components/ui/stepper'
import { formatCount } from '../../../lib/format-count'
import { useCreateGroup } from '../api/create-group'

type PaymentOrder = 'rent-first' | 'oldest-first'
type LateFeeUnit = 'cents' | 'percent'

type CreateGroupSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const paymentOrderHints: Record<PaymentOrder, string> = {
  'rent-first': 'Rent is paid before late fees and other charges.',
  'oldest-first': 'The oldest unpaid charge is paid first.',
}

const sanitizeLateFee = (input: string, unit: LateFeeUnit) => {
  const [whole = '', ...rest] = input.replace(/[^\d.]/g, '').split('.')
  const amount =
    rest.length > 0 ? `${whole}.${rest.join('').slice(0, 2)}` : whole
  return unit === 'percent' && Number(amount) > 100 ? '100' : amount
}

const toLateFeeAmount = (lateFee: string, unit: LateFeeUnit) =>
  unit === 'cents' ? Math.round(Number(lateFee) * 100) : Number(lateFee)

const timeZones = Intl.supportedValuesOf('timeZone')
const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

const formatTimeZone = (timeZone: string) => {
  const name = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longGeneric',
  })
    .formatToParts()
    .find((part) => part.type === 'timeZoneName')?.value
  const city = timeZone.split('/').at(-1)?.replaceAll('_', ' ')
  return name && city && name !== city ? `${name} (${city})` : timeZone
}

const rowClassName = 'border-line-subtle border-t px-4 py-4 first:border-t-0'

type FormSectionProps = {
  id: string
  title: string
  hint: string
  children: ReactNode
}

const FormSection = ({ id, title, hint, children }: FormSectionProps) => (
  <section aria-labelledby={id} className="flex flex-col gap-2">
    <div className="flex items-baseline justify-between px-1">
      <h3
        id={id}
        className="text-ink-muted text-xs font-semibold tracking-[0.8px] uppercase"
      >
        {title}
      </h3>
      <span className="text-ink-muted text-[13px]">{hint}</span>
    </div>
    <div className="rounded-card border-line bg-surface border">{children}</div>
  </section>
)

export default function CreateGroupSheet({
  open,
  onOpenChange,
}: CreateGroupSheetProps) {
  const ids = useId()
  const createGroup = useCreateGroup()
  const [name, setName] = useState('')
  const [timeZone, setTimeZone] = useState(deviceTimeZone)
  const [paymentOrder, setPaymentOrder] = useState<PaymentOrder>('rent-first')
  const [graceDays, setGraceDays] = useState(5)
  const [lateFee, setLateFee] = useState('')
  const [lateFeeUnit, setLateFeeUnit] = useState<LateFeeUnit>('percent')

  const reset = () => {
    setName('')
    setTimeZone(deviceTimeZone)
    setPaymentOrder('rent-first')
    setGraceDays(5)
    setLateFee('')
    setLateFeeUnit('percent')
    createGroup.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    createGroup.mutate(
      {
        name: name.trim(),
        settings: { timeZone },
        defaultRules: {
          rentFirstPayments: paymentOrder === 'rent-first',
          gracePeriodDays: graceDays,
          lateFeeAmount: toLateFeeAmount(lateFee, lateFeeUnit),
          lateFeeUnit,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          reset()
        },
      },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) reset()
      }}
      title="New group"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${ids}-name`}
            className="text-ink-muted px-1 text-sm font-medium"
          >
            Name
          </label>
          <input
            id={`${ids}-name`}
            required
            maxLength={46}
            autoComplete="off"
            placeholder="e.g. Elm Street"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="border-line bg-surface placeholder:text-ink-muted/60 focus:border-brand h-14 rounded-2xl border px-4 text-lg font-semibold outline-none"
          />
        </div>

        <FormSection
          id={`${ids}-settings`}
          title="Settings"
          hint="Change anytime in settings"
        >
          <label className={`${rowClassName} relative flex items-center gap-3`}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-ink-muted text-sm">Time zone</span>
              <span className="truncate font-semibold">
                {formatTimeZone(timeZone)}
              </span>
            </span>
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="text-ink-muted size-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
            <select
              aria-label="Time zone"
              value={timeZone}
              onChange={(event) => setTimeZone(event.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {timeZones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll('_', ' ')}
                </option>
              ))}
            </select>
          </label>
        </FormSection>

        <FormSection
          id={`${ids}-default-rules`}
          title="Default rules"
          hint="Prefilled for new tenants"
        >
          <div className={`${rowClassName} flex flex-col gap-3`}>
            <span className="text-ink-muted text-sm">Payments go to</span>
            <SegmentedControl
              label="Payments go to"
              value={paymentOrder}
              onChange={setPaymentOrder}
              options={[
                { value: 'rent-first', label: 'Rent first' },
                { value: 'oldest-first', label: 'Oldest first' },
              ]}
            />
            <span className="text-ink-muted text-[13px]">
              {paymentOrderHints[paymentOrder]}
            </span>
          </div>

          <div className={`${rowClassName} flex items-center gap-3`}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-ink-muted text-sm">Grace period</span>
              <span className="text-ink-muted text-[13px]">
                Days after the due date
              </span>
            </span>
            <Stepper
              value={graceDays}
              onChange={setGraceDays}
              min={0}
              format={(days) => formatCount(days, 'day')}
              decrementLabel="Fewer grace days"
              incrementLabel="More grace days"
            />
          </div>

          <div className={`${rowClassName} flex items-center gap-3`}>
            <label
              htmlFor={`${ids}-late-fee`}
              className="flex min-w-0 flex-1 flex-col gap-0.5"
            >
              <span className="text-ink-muted text-sm">Suggested late fee</span>
              <span className="text-ink-muted text-[13px]">
                Offered on tenants after the grace period
              </span>
            </label>
            <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center gap-1.5 rounded-xl border pr-3 pl-1.5">
              <SegmentedControl
                label="Late fee unit"
                size="sm"
                value={lateFeeUnit}
                onChange={(unit) => {
                  setLateFeeUnit(unit)
                  setLateFee('')
                }}
                options={[
                  { value: 'cents', label: '$' },
                  { value: 'percent', label: '%' },
                ]}
              />
              <input
                id={`${ids}-late-fee`}
                inputMode="decimal"
                autoComplete="off"
                placeholder="0"
                value={lateFee}
                onChange={(event) =>
                  setLateFee(sanitizeLateFee(event.target.value, lateFeeUnit))
                }
                className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
              />
            </div>
          </div>
        </FormSection>

        <div className="flex flex-col gap-3">
          {createGroup.isError ? (
            <p role="alert" className="text-danger text-center text-[13px]">
              Couldn't create the group. Try again.
            </p>
          ) : (
            <p className="text-ink-muted text-center text-[13px]">
              You'll be the owner. Add tenants and invite members next.
            </p>
          )}
          <button
            type="submit"
            disabled={createGroup.isPending}
            className="bg-brand focus-visible:outline-brand h-14 rounded-full text-lg font-semibold text-white transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] disabled:opacity-60"
          >
            {createGroup.isPending ? 'Creating…' : 'Create group'}
          </button>
        </div>
      </form>
    </BottomSheet>
  )
}
