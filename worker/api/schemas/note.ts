import * as z from 'zod'

// blank notes are stored as null
export const noteSchema = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .nullable()
    .transform((value) => value || null)
