import Button from '../../components/ui/button'
import { hideFailure, showFailure } from '../../lib/error-snackbar'
import Variant from '../variant'

const note = {
  title: 'This note wasn’t saved',
  reassurance: 'What you wrote is still here.',
}

// the app has one, at the bottom of this page
export default function ErrorSnackbarPreview() {
  return (
    <>
      <Variant name="Without an action">
        <Button
          variant="outline"
          onClick={() =>
            showFailure({
              title: 'This payment wasn’t saved',
              reassurance: 'Nothing changed on the statement.',
            })
          }
        >
          Fail to save a payment
        </Button>
      </Variant>
      <Variant name="With Try again, which works after a second">
        <Button
          variant="outline"
          onClick={() =>
            showFailure(note, () => setTimeout(() => hideFailure(note), 1000))
          }
        >
          Fail to save a note
        </Button>
      </Variant>
      <Variant name="Long text">
        <Button
          variant="outline"
          onClick={() =>
            showFailure(
              {
                title:
                  'The payment of $12,649.50 from Bartholomew Featherstonehaugh wasn’t cancelled',
                reassurance:
                  'Nothing changed on the statement, and it still counts.',
              },
              () => {},
            )
          }
        >
          Fail at length
        </Button>
      </Variant>
    </>
  )
}
