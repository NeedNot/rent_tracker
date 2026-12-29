import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn } from '../../lib/utils'

type RowProps = useRender.ComponentProps<'div'> & {
  // hover, press and focus styles, for a row rendered as a link or button
  pressable?: boolean
}

export default function Row({
  render,
  ref,
  pressable,
  className,
  ...props
}: RowProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: mergeProps<'div'>(
      {
        className: cn(
          'flex w-full min-w-0 items-center border-b border-subtle',
          pressable &&
            'press-quiet focus-ring-inside text-left [--press-inset:0_-16px]',
          className,
        ),
      },
      props,
    ),
  })
}
