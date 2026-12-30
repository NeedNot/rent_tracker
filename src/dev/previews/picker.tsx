import { useState, type ComponentProps } from 'react'
import Button from '../../components/ui/button'
import CurrencyField from '../../components/ui/currency-field'
import Field from '../../components/ui/field'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import Picker from '../../components/ui/picker'
import Variant from '../variant'

const daysOfGrace = Array.from({ length: 31 }, (_, days) => ({
  value: days,
  label: days === 1 ? '1 day' : `${days} days`,
}))

const timeZones = [
  { value: 'America/New_York', label: 'New York, Eastern Time' },
  { value: 'America/Chicago', label: 'Chicago, Central Time' },
  { value: 'America/Denver', label: 'Denver, Mountain Time' },
  { value: 'America/Phoenix', label: 'Phoenix, Mountain Time all year' },
  { value: 'America/Los_Angeles', label: 'Los Angeles, Pacific Time' },
  { value: 'America/Anchorage', label: 'Anchorage, Alaska Time' },
  { value: 'Pacific/Honolulu', label: 'Honolulu, Hawaii Time' },
]

const places = [
  { value: 'bakery', label: 'The apartment above the bakery' },
  {
    value: 'rear',
    label:
      'The apartment above the bakery on North Sycamore Avenue, rear entrance',
  },
  { value: 'long', label: 'Bartholomew-Featherstonehaugh-Cholmondeley' },
]

type DaysPickerProps = Omit<
  ComponentProps<typeof Picker<number>>,
  'label' | 'value' | 'onValueChange' | 'options'
> & {
  label?: string
  initial?: number | null
}

function DaysPicker({
  label = 'Days of grace',
  initial = 5,
  ...picker
}: DaysPickerProps) {
  const [days, setDays] = useState(initial)
  return (
    <Picker
      label={label}
      value={days}
      onValueChange={setDays}
      options={daysOfGrace}
      {...picker}
    />
  )
}

function TimeZonePicker() {
  const [timeZone, setTimeZone] = useState('America/Chicago')
  return (
    <Picker
      label="Time zone"
      value={timeZone}
      onValueChange={setTimeZone}
      options={timeZones}
      hint="Decides when rent turns late"
    />
  )
}

function PlacePicker() {
  const [place, setPlace] = useState('rear')
  return (
    <Picker
      label="What the tenant sees at the top of every statement you send them"
      value={place}
      onValueChange={setPlace}
      options={places}
      hint="Use the name on the lease, or whatever you both call the place"
    />
  )
}

function LateRent() {
  const [cents, setCents] = useState<number | null>(5000)
  return (
    <div className="grid grid-cols-2 gap-x-4">
      <CurrencyField
        label="Late fee"
        valueCents={cents}
        onValueChange={setCents}
      />
      <DaysPicker />
    </div>
  )
}

function InDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Birch Row')
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        New group
      </Button>
      {open && (
        <FullscreenDialog
          title="New group"
          description="You can change any of this later."
          onClose={() => setOpen(false)}
        >
          <div className="flex flex-col gap-5 px-4 pt-6">
            <Field label="Name" value={name} onValueChange={setName} />
            <TimeZonePicker />
            <LateRent />
            <p className="h-120">Enough below to make the dialog scroll</p>
            <DaysPicker label="Near the end" initial={25} />
          </div>
        </FullscreenDialog>
      )}
    </>
  )
}

export default function PickerPreview() {
  return (
    <>
      <Variant name="Filled">
        <DaysPicker hint="Shown on the statement" />
      </Variant>
      <Variant name="Empty">
        <DaysPicker
          initial={null}
          placeholder="5 days"
          hint="Shown on the statement"
        />
      </Variant>
      <Variant name="Error">
        <DaysPicker
          hint="Shown on the statement"
          error="Choose the days of grace"
        />
      </Variant>
      <Variant name="Disabled">
        <DaysPicker hint="Shown on the statement" disabled />
      </Variant>
      <Variant name="Seven options">
        <TimeZonePicker />
      </Variant>
      <Variant name="Beside a Currency Field">
        <LateRent />
      </Variant>
      <Variant name="Long texts">
        <PlacePicker />
      </Variant>
      <Variant name="In a dialog that scrolls">
        <InDialog />
      </Variant>
    </>
  )
}
