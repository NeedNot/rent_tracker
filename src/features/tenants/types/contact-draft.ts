import type { TenantContact } from '../../../../worker/db/schema'

export type ContactDraft = Required<TenantContact>

export const emptyContactDraft: ContactDraft = {
  name: '',
  email: '',
  phone: '',
}

export const toTenantContact = (draft: ContactDraft) => {
  const contact: TenantContact = {
    name: draft.name.trim() || undefined,
    email: draft.email.trim() || undefined,
    phone: draft.phone || undefined,
  }
  return Object.values(contact).some(Boolean) ? contact : undefined
}
