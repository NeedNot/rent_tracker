import {
  DotsThreeIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from '@phosphor-icons/react'
import AppBar from '../../components/ui/app-bar'
import Button from '../../components/ui/button'
import ButtonLink from '../../components/ui/button-link'
import Variant from '../variant'

export default function AppBarPreview() {
  return (
    <>
      <Variant name="No actions">
        <div className="-mx-4">
          <AppBar backTo="/" />
        </div>
      </Variant>
      <Variant name="One action">
        <div className="-mx-4">
          <AppBar backTo="/">
            <Button variant="icon" aria-label="More">
              <DotsThreeIcon weight="bold" />
            </Button>
          </AppBar>
        </div>
      </Variant>
      <Variant name="Two actions, as on Group">
        <div className="-mx-4">
          <AppBar backTo="/">
            <ButtonLink
              to="/dev/app-bar"
              variant="icon"
              aria-label="New tenant"
            >
              <PlusIcon weight="bold" />
            </ButtonLink>
            <ButtonLink
              to="/dev/app-bar"
              variant="icon"
              aria-label="Group settings"
            >
              <SlidersHorizontalIcon weight="bold" />
            </ButtonLink>
          </AppBar>
        </div>
      </Variant>
    </>
  )
}
