import { ArrowLeftIcon, GearSixIcon, PlusIcon } from '@phosphor-icons/react'
import Button from '../../components/ui/button'
import ButtonLink from '../../components/ui/button-link'
import Variant from '../variant'

export default function ButtonPreview() {
  return (
    <>
      <Variant name="Primary, large and medium">
        <Button>Save payment</Button>
        <Button size="md">Save payment</Button>
      </Variant>
      <Variant name="Danger">
        <Button variant="danger">Cancel payment</Button>
      </Variant>
      <Variant name="Black">
        <Button variant="black">Save payment</Button>
        <Button variant="black" size="md">
          Save payment
        </Button>
      </Variant>
      <Variant name="White (its place is on red or black)">
        <Button variant="white">Save payment</Button>
      </Variant>
      <Variant name="Secondary, large and disabled">
        <Button variant="secondary">Add charge</Button>
        <Button variant="secondary" disabled>
          Add charge
        </Button>
      </Variant>
      <Variant name="Outline, large and medium">
        <Button variant="outline">Save payment</Button>
        <Button variant="outline" size="md">
          Save payment
        </Button>
      </Variant>
      <Variant name="Text">
        <Button variant="text">Edit</Button>
        <Button variant="link">Show earlier entries</Button>
        <Button variant="link" disabled>
          Show earlier entries
        </Button>
      </Variant>
      <Variant name="On black, as in Bottom Bar">
        <div className="bg-inverse flex flex-col gap-4 p-4">
          <Button variant="white" size="md">
            Add late fee
          </Button>
          <Button variant="outline-inverse" size="md">
            Not now
          </Button>
          <Button variant="link-inverse">Undo</Button>
        </div>
      </Variant>
      <Variant name="Icon">
        <div className="flex gap-6">
          <Button variant="icon" aria-label="Add a tenant">
            <PlusIcon weight="bold" />
          </Button>
          <Button variant="icon" aria-label="Add a tenant" disabled>
            <PlusIcon weight="bold" />
          </Button>
        </div>
      </Variant>
      <Variant name="Disabled">
        <Button disabled>Save payment</Button>
        <Button variant="black" size="md" disabled>
          Save payment
        </Button>
        <Button variant="outline" disabled>
          Save payment
        </Button>
        <Button variant="outline" size="md" disabled>
          Save payment
        </Button>
        <Button variant="text" disabled>
          Edit
        </Button>
      </Variant>
      <Variant name="Loading">
        <Button loading>Save payment</Button>
        <Button variant="black" size="md" loading>
          Save payment
        </Button>
        <Button variant="outline" loading>
          Save payment
        </Button>
        <Button loading>
          Save the payment and apply it to the oldest unpaid charges first
        </Button>
      </Variant>
      <Variant name="On red, as in Task Card">
        <div className="bg-late flex flex-col gap-4 p-4">
          <div className="flex gap-2">
            <Button variant="black" size="md" className="flex-1">
              Paid
            </Button>
            <Button variant="white" size="md" className="w-32.5">
              Later
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="black" size="md" className="flex-1" disabled>
              Paid
            </Button>
            <Button variant="white" size="md" className="w-32.5" disabled>
              Later
            </Button>
          </div>
        </div>
      </Variant>
      <Variant name="Links">
        <ButtonLink to="/dev/button">Create a group</ButtonLink>
        <ButtonLink to="/dev/button" variant="outline">
          Back to groups
        </ButtonLink>
        <ButtonLink to="/dev/button" variant="text">
          New group
        </ButtonLink>
        <div className="flex items-center justify-between">
          <span className="type-body-strong">December 2026</span>
          <ButtonLink to="/dev/button" variant="text">
            New group
          </ButtonLink>
        </div>
      </Variant>
      <Variant name="Icon links">
        <div className="flex items-center justify-between">
          <ButtonLink to="/dev/button" variant="icon" aria-label="Back">
            <ArrowLeftIcon weight="bold" />
          </ButtonLink>
          <ButtonLink
            to="/dev/button"
            variant="icon"
            aria-label="Group settings"
          >
            <GearSixIcon weight="bold" />
          </ButtonLink>
        </div>
      </Variant>
      <Variant name="Long labels">
        <Button>
          Save the payment and apply it to the oldest unpaid charges first
        </Button>
        <Button variant="outline">
          Go back to Bartholomew Featherstonehaugh at 1st Street Duplex
        </Button>
        <Button variant="text">
          Clear the search for Bartholomew Featherstonehaugh at 1st Street
          Duplex
        </Button>
        <div className="flex gap-2">
          <Button variant="black" size="md" className="flex-1">
            Paid in full by check today
          </Button>
          <Button variant="black" size="md" className="w-32.5">
            Remind me next week
          </Button>
        </div>
      </Variant>
    </>
  )
}
