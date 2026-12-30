import { useState } from 'react'
import BottomBar from '../../components/ui/bottom-bar'
import Button from '../../components/ui/button'
import Variant from '../variant'

const question = 'December is 20 days late. Add the $50 late fee?'

const undo = <Button variant="link-inverse">Undo</Button>

const buttons = (loading = false) => (
  <>
    <Button variant="white" size="md" loading={loading}>
      Add late fee
    </Button>
    <Button variant="outline-inverse" size="md">
      Not now
    </Button>
  </>
)

// a transformed box holds the fixed bar in its place on this page
function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 h-44 translate-0 overflow-hidden">{children}</div>
  )
}

function InPlace() {
  const [added, setAdded] = useState(false)

  return added ? (
    <BottomBar
      text="$50 late fee added for December."
      action={
        <Button variant="link-inverse" onClick={() => setAdded(false)}>
          Undo
        </Button>
      }
    />
  ) : (
    <BottomBar
      text={question}
      actions={
        <>
          <Button variant="white" size="md" onClick={() => setAdded(true)}>
            Add late fee
          </Button>
          <Button variant="outline-inverse" size="md">
            Not now
          </Button>
        </>
      }
    />
  )
}

export default function BottomBarPreview() {
  return (
    <>
      <Variant name="One action">
        <Frame>
          <BottomBar text="Late fee added." action={undo} />
        </Frame>
      </Variant>
      <Variant name="Two actions">
        <Frame>
          <BottomBar text={question} actions={buttons()} />
        </Frame>
      </Variant>
      <Variant name="Added">
        <Frame>
          <BottomBar text="$50 late fee added for December." action={undo} />
        </Frame>
      </Variant>
      <Variant name="Not now">
        <Frame>
          <BottomBar
            text="Not now, then. Add charge still has it."
            action={undo}
          />
        </Frame>
      </Variant>
      <Variant name="Saving">
        <Frame>
          <BottomBar text={question} actions={buttons(true)} />
        </Frame>
      </Variant>
      <Variant name="Long text and labels">
        <Frame>
          <BottomBar
            text="$1,250.00 payment from Bartholomew Featherstonehaugh cancelled, and December is unpaid again."
            action={undo}
          />
        </Frame>
        <Frame>
          <BottomBar
            text="September is 112 days late. Add the $1,250.00 late fee?"
            actions={
              <>
                <Button variant="white" size="md">
                  Add the $1,250.00 late fee
                </Button>
                <Button variant="outline-inverse" size="md">
                  Remind me next week
                </Button>
              </>
            }
          />
        </Frame>
      </Variant>
      <Variant name="Changes in place (press Add late fee)">
        <Frame>
          <InPlace />
        </Frame>
      </Variant>
    </>
  )
}
