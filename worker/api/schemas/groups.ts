import * as z from 'zod'

export const groupSchema = z.object({
    id: z.string(),
    name: z.string().trim().min(1),
    createdAt: z.string()
})

export type Group = z.infer<typeof groupSchema>

export const createGroupSchema = groupSchema.pick({ 
    name: true
})

export const selectGroupSchema = groupSchema.pick({
    id: true
})

export const updateGroupSchema = createGroupSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
)