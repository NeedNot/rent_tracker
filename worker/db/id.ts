import { customAlphabet } from 'nanoid'

const ID_LENGTH = 12

const nano = customAlphabet(
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  ID_LENGTH,
)

export type IdPrefix = 'acc' | 'grp' | 'ten' | 'lse' | 'pay' | 'chg'

export const prefixedId = (prefix: IdPrefix) => () => `${prefix}_${nano()}`

export const prefixedIdLength = (prefix: IdPrefix) =>
  prefix.length + 1 + ID_LENGTH
