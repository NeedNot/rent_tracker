import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { JSX } from 'react'

export type PartProps = useRender.ComponentProps<'div'>

// renders a styled element that callers can swap with `render`, e.g. render={<ul />}
export default function usePart(
  { render, ...props }: PartProps,
  className: string,
  defaultTagName: keyof JSX.IntrinsicElements = 'div',
) {
  return useRender({
    render,
    defaultTagName,
    props: mergeProps<'div'>({ className }, props),
  })
}
