import { twMerge } from 'tailwind-merge'

// joins classes; when two set the same thing, the later one wins
export function cn(...classes: (string | false | null | undefined)[]) {
  return twMerge(classes)
}
