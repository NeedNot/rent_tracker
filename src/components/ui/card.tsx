import usePart, { type PartProps } from './use-part'

const variants = {
  default: 'rounded-card border-line bg-surface border',
  hero: 'rounded-hero border-line bg-surface border',
  heroInk: 'rounded-hero bg-ink text-white',
}

type CardProps = PartProps & {
  variant?: keyof typeof variants
}

export default function Card({ variant = 'default', ...props }: CardProps) {
  return usePart(props, variants[variant])
}

export function CardContent(props: PartProps) {
  return usePart(props, 'p-4')
}
