import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { cn } from '../../lib/utils'

const variants = {
  line: 'field-rule',
  box: 'field-box',
}

type FieldFrameProps = useRender.ComponentProps<'div'> & {
  variant: keyof typeof variants
}

// The surface and bottom rule around an input, or a picker's button.
// Height, padding and gap come from className.
export default function FieldFrame({
  variant,
  className,
  render,
  ref,
  ...props
}: FieldFrameProps) {
  return useRender({
    render,
    ref,
    props: mergeProps<'div'>(
      { className: cn('flex items-center', variants[variant], className) },
      props,
    ),
  })
}
