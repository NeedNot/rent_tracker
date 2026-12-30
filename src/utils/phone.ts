// keeps up to 10 digits as (555) 555-5555, dropping a leading US country code
export const formatPhone = (input: string) => {
  const digits = input
    .replace(/\D/g, '')
    .replace(/^1(?=\d{10})/, '')
    .slice(0, 10)
  if (digits.length <= 3) return digits && `(${digits}`
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

// "(312) 555-0142" -> "tel:+13125550142"
export const phoneLink = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`
