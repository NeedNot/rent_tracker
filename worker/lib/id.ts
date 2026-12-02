import { customAlphabet } from 'nanoid'

const ID_LENGTH = 12

const nano = customAlphabet(
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  ID_LENGTH,
)

export const prefixedId = (prefix: string) => () => `${prefix}_${nano()}`

export const prefixedIdLength = (prefix: string) =>
  prefix.length + 1 + ID_LENGTH
