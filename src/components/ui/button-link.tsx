import { Link, type LinkProps } from 'react-router'
import { buttonStyles, type ButtonStyleProps } from './button-styles'

type ButtonLinkProps = Omit<LinkProps, 'className'> & ButtonStyleProps

export default function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonStyles({ variant, size, className } as ButtonStyleProps)}
      {...props}
    />
  )
}
