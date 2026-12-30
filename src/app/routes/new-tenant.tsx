import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import { useGroup } from '../../features/groups/api/get-group'
import { todayIn } from '../../features/groups/types/time-zone'
import { useCreateTenant } from '../../features/tenants/api/create-tenant'
import NewTenantForm from '../../features/tenants/components/new-tenant-form'
import {
  emptyTenantDraft,
  toNewTenant,
  type TenantDraft,
} from '../../features/tenants/types/tenant-draft'
import { useClosePopup } from '../../hooks/use-close-popup'
import { isSame } from '../../utils/is-same'

export default function NewTenantRoute() {
  const { groupId = '' } = useParams()
  const { data: group } = useGroup(groupId)
  const createTenant = useCreateTenant(groupId)
  const navigate = useNavigate()
  const close = useClosePopup(`/groups/${groupId}`)
  const [changes, setChanges] = useState<Partial<TenantDraft>>({})

  // the Group screen behind shows that it is loading, or what went wrong
  if (!group) return null

  const today = todayIn(group.settings.timeZone)
  const untouched = emptyTenantDraft(group.defaultRules, today)
  const draft = { ...untouched, ...changes }
  const canLose = createTenant.isIdle || createTenant.isError

  return (
    <FullscreenDialog
      title="New tenant"
      description={group.name}
      onClose={close}
      discardQuestion={
        canLose && !isSame(draft, untouched)
          ? 'Discard this tenant?'
          : undefined
      }
    >
      <NewTenantForm
        draft={draft}
        onChange={(more) => setChanges((current) => ({ ...current, ...more }))}
        today={today}
        saving={createTenant.isPending}
        failed={createTenant.isError}
        onSubmit={() =>
          createTenant.mutate(toNewTenant(draft), {
            // going back from the new tenant skips this form
            onSuccess: ({ id }) =>
              navigate(`/tenants/${id}`, { replace: true }),
          })
        }
      />
    </FullscreenDialog>
  )
}
