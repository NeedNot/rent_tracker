import { useId, useState, type FormEvent } from 'react'
import type { TenantRules } from '../../../../worker/db/schema'
import BottomSheet from '../../../components/ui/bottom-sheet'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import NameField from '../../../components/ui/name-field'
import SubmitFooter from '../../../components/ui/submit-footer'
import RulesSection from '../../tenants/components/rules-section'
import { toRulesDraft, toTenantRules } from '../../tenants/types/rules-draft'
import { useCreateGroup } from '../api/create-group'

type CreateGroupSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const initialRules: TenantRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 0,
  lateFeeUnit: 'basisPoints',
}

const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const timeZones = [
  ...new Set([deviceTimeZone, ...Intl.supportedValuesOf('timeZone')]),
]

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

export default function CreateGroupSheet({
  open,
  onOpenChange,
}: CreateGroupSheetProps) {
  const ids = useId()
  const createGroup = useCreateGroup()
  const [name, setName] = useState('')
  const [timeZone, setTimeZone] = useState(deviceTimeZone)
  const [rules, setRules] = useState(() => toRulesDraft(initialRules))

  const reset = () => {
    setName('')
    setTimeZone(deviceTimeZone)
    setRules(toRulesDraft(initialRules))
    createGroup.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    createGroup.mutate(
      {
        name: name.trim(),
        settings: { timeZone },
        defaultRules: toTenantRules(rules),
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
        <NameField
          id={`${ids}-name`}
          maxLength={46}
          placeholder="e.g. Elm Street"
          value={name}
          onChange={setName}
        />

        <FormSection
          id={`${ids}-settings`}
          title="Settings"
          hint="Change anytime in settings"
        >
          <label
            className={`${formRowClassName} relative flex items-center gap-3`}
          >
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

        <RulesSection
          id={`${ids}-default-rules`}
          title="Default rules"
          hint="Prefilled for new tenants"
          value={rules}
          onChange={setRules}
        />

        <SubmitFooter
          label="Create group"
          pendingLabel="Creating…"
          hint="You'll be the owner. Add tenants and invite members next."
          error={
            createGroup.isError
              ? "Couldn't create the group. Try again."
              : undefined
          }
          pending={createGroup.isPending}
        />
      </form>
    </BottomSheet>
  )
}
