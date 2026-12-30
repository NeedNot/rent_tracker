import { MinusCircleIcon } from '@phosphor-icons/react'
import ButtonLink from './button-link'
import PageMessage from './page-message'

export default function NotFound() {
  return (
    <PageMessage
      icon={<MinusCircleIcon weight="bold" />}
      title="Nothing here"
      actions={<ButtonLink to="/">Back to groups</ButtonLink>}
    >
      This tenant or group was deleted, or the link is wrong.
    </PageMessage>
  )
}
