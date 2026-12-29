import { CaretRightIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import Row from '../../components/ui/row'
import RowList from '../../components/ui/row-list'
import Variant from '../variant'

const steps = [
  'Create a group for a building, a street or anything you manage together.',
  'Add each tenant with their rent and due day.',
  'Record payments. Who owes what works itself out.',
]

export default function RowPreview() {
  return (
    <>
      <Variant name="Pressable links (group row)">
        <RowList>
          <li>
            <Row pressable render={<Link to="/dev/row" />} className="h-16.5">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline">
                  <span className="type-body-strong min-w-0 flex-1">
                    Harbor Row
                  </span>
                  <span className="w-20.5 text-right">$11,400</span>
                  <span className="type-body-strong w-19.5 text-right">$0</span>
                </span>
                <span className="type-caption text-secondary">6 units</span>
              </span>
            </Row>
          </li>
          <li>
            <Row
              pressable
              render={<Link to="/dev/row" />}
              className="min-h-16.5 py-2"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline">
                  <span className="type-body-strong min-w-0 flex-1 wrap-anywhere">
                    The Old Schoolhouse Apartments on Wintergreen Boulevard
                  </span>
                  <span className="w-20.5 text-right">$111,400</span>
                  <span className="type-body-strong text-late w-19.5 text-right">
                    $10,650
                  </span>
                </span>
                <span className="type-caption text-secondary">128 units</span>
              </span>
            </Row>
          </li>
        </RowList>
      </Variant>

      <Variant name="Pressable button (person match)">
        <Row
          pressable
          render={<button type="button" />}
          className="h-16 justify-between"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="type-body-strong">Dana Whitfield</span>
            <span className="type-caption text-secondary">
              Unit 3B, Maple Court
            </span>
          </span>
          <span className="type-body-strong">Paid</span>
        </Row>
      </Variant>

      <Variant name="Ruled ordered list, items at the top (step row)">
        <RowList ruled render={<ol />}>
          {steps.map((text, i) => (
            <Row
              key={text}
              render={<li />}
              className="items-start gap-3.5 pt-3 pb-2.75"
            >
              <span className="type-body-strong w-5">{i + 1}</span>
              <span className="flex-1">{text}</span>
            </Row>
          ))}
        </RowList>
      </Variant>

      <Variant name="Gap and minimum height (link row)">
        <Row
          pressable
          render={<Link to="/dev/row" />}
          className="min-h-14.5 gap-3 py-2.5"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="type-body-strong">Rent and lease</span>
            <span className="type-caption text-secondary">
              Lease ends Feb 28, 2027
            </span>
          </span>
          <span className="text-secondary">$1,550</span>
          <CaretRightIcon weight="bold" size={20} className="shrink-0" />
        </Row>
      </Variant>

      <Variant name="Not pressable (ledger columns)">
        <Row className="min-h-12.25 py-2.25">
          <span className="type-caption text-secondary w-15.25">Dec 5</span>
          <span className="min-w-0 flex-1">Zelle payment</span>
          <span className="type-body-strong text-payment w-20 text-right">
            $950
          </span>
          <span className="type-caption w-18 text-right">$600</span>
        </Row>
      </Variant>
    </>
  )
}
