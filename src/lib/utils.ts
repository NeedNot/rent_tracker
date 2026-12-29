import { extendTailwindMerge } from 'tailwind-merge'

// knows our own type-* classes, so type-caption replaces type-body
const merge = extendTailwindMerge<'type'>({
  extend: { classGroups: { type: [{ type: [() => true] }] } },
})

// joins classes; when two set the same thing, the later one wins
export function cn(...classes: (string | false | null | undefined)[]) {
  return merge(classes)
}
