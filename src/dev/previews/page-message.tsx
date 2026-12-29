import { MinusCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import Button from '../../components/ui/button'
import PageMessage from '../../components/ui/page-message'
import Variant from '../variant'

const late = <WarningCircleIcon weight="fill" className="text-danger" />
const none = <MinusCircleIcon weight="bold" />

export default function PageMessagePreview() {
  return (
    <>
      <Variant name="Could not load">
        <PageMessage
          icon={late}
          title="This didn’t load"
          actions={<Button>Try again</Button>}
        >
          Something went wrong on our side, not yours. Your records are safe.
        </PageMessage>
      </Variant>
      <Variant name="Offline">
        <PageMessage
          icon={none}
          title="You’re offline"
          actions={<Button>Try again</Button>}
        >
          Rent Tracker needs a connection to show balances you can trust.
          Everything you saved is safe.
        </PageMessage>
      </Variant>
      <Variant name="No access, long text">
        <PageMessage
          icon={none}
          title="You’re not in this group anymore"
          actions={<Button>Back to groups</Button>}
        >
          Someone removed you from Oak Lane Triplex. Ask its owner if that was a
          mistake.
        </PageMessage>
      </Variant>
      <Variant name="Not found, no actions">
        <PageMessage icon={none} title="Nothing here">
          This tenant or group was deleted, or the link is wrong.
        </PageMessage>
      </Variant>
    </>
  )
}
