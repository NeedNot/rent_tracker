// whether two flat objects hold the same values
export const isSame = <T extends object>(a: T, b: T) =>
  (Object.keys(b) as (keyof T)[]).every((key) => a[key] === b[key])
