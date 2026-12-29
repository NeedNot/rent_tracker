import { Button as BaseButton } from '@base-ui/react/button'
import { buttonStyles, type ButtonStyleProps } from './button-styles'

type ButtonProps = Omit<BaseButton.Props, 'className'> & ButtonStyleProps

export default function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={buttonStyles({ variant, size, className } as ButtonStyleProps)}
      {...props}
    />
  )
}
