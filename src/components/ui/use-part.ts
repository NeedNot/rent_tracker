import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { JSX } from 'react'
import { cn } from '../../lib/utils'

export type PartProps = useRender.ComponentProps<'div'>

// renders a styled element that callers can swap with `render`, e.g. render={<ul />}
export default function usePart(
  { render, className, ...props }: PartProps,
  baseClassName: string,
  defaultTagName: keyof JSX.IntrinsicElements = 'div',
) {
  return useRender({
    render,
    defaultTagName,
    props: mergeProps<'div'>(
      { className: cn(baseClassName, className) },
      props,
    ),
  })
}
