import Card from './card'
import usePart, { type PartProps } from './use-part'

// rendered as a link or button, the row itself is the tap target
export default function Item(props: PartProps) {
  return usePart(
    props,
    'focus-visible:outline-brand flex items-center gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 [&:is(a,button)]:active:bg-black/5 [&:is(button)]:w-full',
  )
}

export function ItemGroup({ className = '', ...props }: PartProps) {
  return (
    <Card
      className={`divide-line-subtle divide-y overflow-hidden ${className}`}
      {...props}
    />
  )
}

export function ItemContent(props: PartProps) {
  return usePart(props, 'flex min-w-0 flex-1 flex-col gap-0.5')
}

export function ItemLabel(props: PartProps) {
  return usePart(props, 'text-ink-muted text-sm', 'span')
}

export function ItemTitle(props: PartProps) {
  return usePart(props, 'truncate font-semibold', 'span')
}

export function ItemDescription(props: PartProps) {
  return usePart(props, 'text-ink-muted text-[13px]', 'span')
}

export function ItemActions(props: PartProps) {
  return usePart(props, 'flex shrink-0 items-center gap-3')
}
