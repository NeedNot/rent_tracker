import { PlusIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import Button from '../../../components/ui/button'
import FullscreenDialog from '../../../components/ui/fullscreen-dialog'
import { cn } from '../../../lib/utils'
import { useSaveLeases } from '../api/save-leases'
import {
  changeLease,
  changesPast,
  leaseFrom,
  nextLeaseMonth,
  removeLease,
  toGridLease,
  type LeasePlan,
  type SavedLease,
} from '../types/lease-plan'
import { newLooseEnds, type LooseEnd } from '../types/loose-ends'
import { leaseErrors } from '../types/new-lease'
import { useLeasePlan, type PlanStart } from '../utils/use-lease-plan'
import ChangePastSheet from './change-past-sheet'
import EditLeaseForm from './edit-lease-form'
import LeaseGrid from './lease-grid'

type EditLeasesProps = {
  tenantId: string
  leases: SavedLease[]
  start: PlanStart
  today: string
  // once it has slid away; what a save leaves to settle
  onClosed: (looseEnds: LooseEnd[]) => void
}

export default function EditLeases({
  tenantId,
  leases,
  start,
  today,
  onClosed,
}: EditLeasesProps) {
  const { saved, plan, selected, shown, toSave, canSave, ...editor } =
    useLeasePlan(leases, start)
  const [showErrors, setShowErrors] = useState(false)
  const [asking, setAsking] = useState(false)
  const save = useSaveLeases(tenantId)
  const grid = useRef<HTMLDivElement>(null)
  const rentField = useRef<HTMLInputElement>(null)
  const lastDayField = useRef<HTMLInputElement>(null)

  const thisMonth = today.slice(0, 7)
  const lease = shown.find(({ key }) => key === selected)

  useEffect(() => {
    // the empty month or the Delete that was pressed is gone
    if (document.activeElement !== document.body) return
    const lease = grid.current?.querySelector<HTMLElement>(
      `[data-lease="${selected}"]`,
    )
    ;(lease ?? grid.current)?.focus({ preventScroll: true })
  }, [selected])

  const change = (next: LeasePlan, key: number | null) => {
    if (!save.isPending) editor.change(next, key)
  }
  const add = (month: string) => {
    const added = leaseFrom(plan, month)
    change(added.plan, added.key)
  }

  // whether every lease is filled in; otherwise it shows the first that isn't
  const check = () => {
    for (const { key, ...draft } of shown) {
      const errors = leaseErrors(draft)
      if (!errors.lastDay && !errors.rent) continue
      flushSync(() => {
        setShowErrors(true)
        editor.change(plan, key)
      })
      const field = errors.lastDay ? lastDayField : rentField
      field.current?.focus()
      return false
    }
    return true
  }
  const saveAll = () =>
    save.mutate(toSave, { onSuccess: () => setAsking(false) })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (save.isPending || !check()) return
    if (changesPast(saved, toSave, today)) setAsking(true)
    else saveAll()
  }

  return (
    <FullscreenDialog
      title="Edit leases"
      description="Tap a lease, or empty months to add one."
      fill
      done={save.isSuccess}
      onClose={() =>
        onClosed(save.isSuccess ? newLooseEnds(saved, save.variables) : [])
      }
      discardQuestion={
        editor.canLose && !save.isPending ? 'Discard your changes?' : undefined
      }
      discardText="The leases stay as they were."
      action={
        <Button
          variant="icon"
          aria-label="Add a lease"
          onClick={() => add(nextLeaseMonth(plan, thisMonth))}
        >
          <PlusIcon weight="bold" />
        </Button>
      }
    >
      <div
        ref={grid}
        tabIndex={-1}
        className="relative mt-3 min-h-50 flex-1 outline-none"
      >
        <div className="absolute inset-0">
          <LeaseGrid
            leases={shown.map(toGridLease)}
            selected={selected}
            thisMonth={thisMonth}
            onSelect={(key) => change(plan, key)}
            onAdd={add}
          />
        </div>
      </div>
      <form
        onSubmit={submit}
        noValidate
        className={cn(
          'border-subtle flex flex-col gap-3.5 border-t px-4 pb-[calc(--spacing(7)+env(safe-area-inset-bottom))]',
          lease ? 'pt-1.5' : 'pt-4',
        )}
      >
        {lease && (
          <EditLeaseForm
            // what is typed in belongs to its lease
            key={lease.key}
            lease={lease}
            errors={showErrors ? leaseErrors(lease) : {}}
            onChange={(changes) =>
              change(changeLease(plan, lease.key, changes), lease.key)
            }
            onDelete={() => change(removeLease(plan, lease.key), null)}
            today={today}
            rentRef={rentField}
            lastDayRef={lastDayField}
          />
        )}
        <Button
          type="submit"
          disabled={!canSave}
          loading={save.isPending && !asking}
        >
          Save changes
        </Button>
      </form>
      <ChangePastSheet
        open={asking}
        saving={save.isPending}
        onSave={saveAll}
        onKeepEditing={() => setAsking(false)}
      />
    </FullscreenDialog>
  )
}
