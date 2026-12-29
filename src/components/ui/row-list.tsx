import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn } from '../../lib/utils'

type RowListProps = useRender.ComponentProps<'ul'> & {
  // a strong line on top, for a list with no table head above it
  ruled?: boolean
}

export default function RowList({
  render,
  ref,
  ruled,
  className,
  ...props
}: RowListProps) {
  return useRender({
    defaultTagName: 'ul',
    render,
    ref,
    props: mergeProps<'ul'>(
      { className: cn(ruled && 'border-t-2 border-strong', className) },
      props,
    ),
  })
}
