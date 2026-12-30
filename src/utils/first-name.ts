// "Dana Whitfield" -> "Dana"
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? ''
