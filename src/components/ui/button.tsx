import { Button as BaseButton } from '@base-ui/react/button'
import { CircleNotchIcon } from '@phosphor-icons/react'
import { buttonStyles, type ButtonStyleProps } from './button-styles'

type ButtonProps = Omit<BaseButton.Props, 'className'> &
  ButtonStyleProps & {
    // shows a spinner and ignores presses, but keeps its color and the focus
    loading?: boolean
  }

export default function Button({
  variant,
  size,
  className,
  type = 'button',
  loading = false,
  onClick,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      className={buttonStyles({ variant, size, className } as ButtonStyleProps)}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      // also keeps a submit button from submitting again
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...props}
    >
      {loading && (
        <CircleNotchIcon
          aria-hidden
          weight="bold"
          size={20}
          className="mr-2 shrink-0 animate-spin"
        />
      )}
      {children}
    </BaseButton>
  )
}
