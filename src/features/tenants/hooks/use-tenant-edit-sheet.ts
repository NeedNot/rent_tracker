import { useState } from 'react'
import { changedFields } from '../../../utils/changed-fields'
import { useUpdateTenant, type UpdateTenantInput } from '../api/update-tenant'

type TenantEditSheetOptions = {
  tenantId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  // reseeds the drafts each time the sheet opens
  onOpen: () => void
}

export const useTenantEditSheet = ({
  tenantId,
  open,
  onOpenChange,
  onOpen,
}: TenantEditSheetOptions) => {
  const updateTenant = useUpdateTenant(tenantId)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) onOpen()
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) updateTenant.reset()
  }

  // sends only the fields that changed, and just closes when none did
  const save = <T extends UpdateTenantInput>(original: T, next: T) => {
    const changes = changedFields(original, next)
    if (Object.keys(changes).length === 0) {
      handleOpenChange(false)
      return
    }
    updateTenant.mutate(changes, { onSuccess: () => onOpenChange(false) })
  }

  return {
    handleOpenChange,
    save,
    isPending: updateTenant.isPending,
    isError: updateTenant.isError,
  }
}
