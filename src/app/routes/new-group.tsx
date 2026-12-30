import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import { useCreateGroup } from '../../features/groups/api/create-group'
import NewGroupForm from '../../features/groups/components/new-group-form'
import {
  emptyGroupDraft,
  isUntouched,
  toNewGroup,
} from '../../features/groups/types/group-draft'

export default function NewGroupRoute() {
  const navigate = useNavigate()
  const openedDirectly = useLocation().key === 'default'
  const createGroup = useCreateGroup()
  const [draft, setDraft] = useState(emptyGroupDraft)

  return (
    <FullscreenDialog
      title="New group"
      description="You can change any of this later."
      onClose={() =>
        // going back keeps the popup out of the browser's history
        openedDirectly ? navigate('/', { replace: true }) : navigate(-1)
      }
      // while saving, closing loses nothing: the group is still created
      discardQuestion={
        isUntouched(draft) || createGroup.isPending
          ? undefined
          : 'Discard this group?'
      }
    >
      <NewGroupForm
        draft={draft}
        onChange={(changes) =>
          setDraft((current) => ({ ...current, ...changes }))
        }
        saving={createGroup.isPending}
        error={
          createGroup.isError
            ? navigator.onLine
              ? 'Something went wrong on our side. What you filled in is still here.'
              : 'You’re offline. What you filled in is still here.'
            : undefined
        }
        onSubmit={() =>
          createGroup.mutate(toNewGroup(draft), {
            onSuccess: ({ id }) => navigate(`/groups/${id}`, { replace: true }),
          })
        }
      />
    </FullscreenDialog>
  )
}
