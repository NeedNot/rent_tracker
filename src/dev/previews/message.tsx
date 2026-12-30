import Message from '../../components/ui/message'
import Variant from '../variant'

export default function MessagePreview() {
  return (
    <>
      <Variant name="Info">
        <Message tone="info" title="What happens next">
          $1,525 is charged on Jan 1, 2027 and every month after. It turns late
          on Jan 6 if it isn’t paid.
        </Message>
      </Variant>
      <Variant name="Info, no title">
        <Message tone="info">Next rent is due Jan 1.</Message>
      </Variant>
      <Variant name="Alert">
        <Message tone="alert" title="This payment wasn’t saved">
          You’re offline. Nothing changed on the statement.
        </Message>
      </Variant>
      <Variant name="Alert, long text">
        <Message
          tone="alert"
          title="Rosewood Gardens Apartments, Building Two wasn’t saved"
        >
          Something went wrong on our side, not yours. Everything you typed is
          still here, so you can try again in a moment.
        </Message>
      </Variant>
    </>
  )
}
