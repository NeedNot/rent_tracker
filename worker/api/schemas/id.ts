import * as z from 'zod'
import { prefixedIdLength, type IdPrefix } from '../../lib/id.ts'

const brand: unique symbol = Symbol('prefixedId')

export type PrefixedIdSchema = z.ZodString & { readonly [brand]: IdPrefix }

export const prefixedIdSchema = (prefix: IdPrefix): PrefixedIdSchema =>
  Object.assign(
    z.string().startsWith(`${prefix}_`).length(prefixedIdLength(prefix)),
    { [brand]: prefix },
  )

type Fields<S> = {
  [K in keyof S]: K extends 'id' | `${string}Id` ? PrefixedIdSchema : z.ZodType
}

export const schemaWithIds = <S extends Fields<S>>(shape: S) => z.object(shape)
