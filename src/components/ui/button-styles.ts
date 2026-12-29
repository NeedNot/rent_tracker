import { cn } from '../../lib/utils'

const fillDisabled = 'data-disabled:bg-disabled data-disabled:text-disabled'

const filled = {
  primary: `press-solid bg-action text-on-color ${fillDisabled}`,
  black: `press-inverse bg-inverse text-inverse ${fillDisabled}`,
  white: `press-quiet bg-page text-primary ${fillDisabled}`,
}

const text = {
  text: 'text-action data-disabled:text-disabled',
}

const sizes = {
  lg: 'min-h-13.5',
  md: 'min-h-12',
}

export type ButtonStyleProps = { className?: string } & (
  | { variant?: keyof typeof filled; size?: keyof typeof sizes }
  | { variant: keyof typeof text; size?: never }
)

export function buttonStyles({
  variant = 'primary',
  size = 'lg',
  className,
}: ButtonStyleProps) {
  return cn(
    'flex items-center justify-center text-center type-body-strong wrap-break-word focus-ring',
    variant in text
      ? // padding cancelled by margin: the press area and ring reach 8px past the label
        cn(
          '-mx-2 min-h-11 w-fit press-quiet px-2',
          text[variant as keyof typeof text],
        )
      : cn(
          'w-full min-w-0 px-3 py-2',
          sizes[size],
          filled[variant as keyof typeof filled],
        ),
    className,
  )
}
