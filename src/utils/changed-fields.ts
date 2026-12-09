// sorted keys so key order doesn't count as a change; JSON drops undefined keys
const normalize = (value: unknown) =>
  JSON.stringify(value, (_, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(
          Object.entries(inner).sort(([a], [b]) => a.localeCompare(b)),
        )
      : inner,
  )

export const changedFields = <T extends object>(
  original: T,
  next: T,
): Partial<T> =>
  Object.fromEntries(
    Object.entries(next).filter(
      ([key, value]) =>
        normalize(value) !== normalize(original[key as keyof T]),
    ),
  ) as Partial<T>
