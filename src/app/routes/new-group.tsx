import { useState } from 'react'
import { useNavigate } from 'react-router'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import { useCreateGroup } from '../../features/groups/api/create-group'
import NewGroupForm from '../../features/groups/components/new-group-form'
import {
  emptyGroupDraft,
  toNewGroup,
} from '../../features/groups/types/group-draft'
import { useClosePopup } from '../../hooks/use-close-popup'
import { isSame } from '../../utils/is-same'

export default function NewGroupRoute() {
  const navigate = useNavigate()
  const close = useClosePopup('/')
  const createGroup = useCreateGroup()
  const [untouched] = useState(emptyGroupDraft)
  const [draft, setDraft] = useState(untouched)

  return (
    <FullscreenDialog
      title="New group"
      description="You can change any of this later."
      onClose={close}
      // while saving, closing loses nothing: the group is still created
      discardQuestion={
        isSame(draft, untouched) || createGroup.isPending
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
        failed={createGroup.isError}
        onSubmit={() =>
          createGroup.mutate(toNewGroup(draft), {
            onSuccess: ({ id }) => navigate(`/groups/${id}`, { replace: true }),
          })
        }
      />
    </FullscreenDialog>
  )
}
