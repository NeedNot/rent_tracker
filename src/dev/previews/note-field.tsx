import { useState } from 'react'
import NoteField from '../../components/ui/note-field'
import Variant from '../variant'

const sample = 'Prefers a text before a call. Spare key is in the office.'

type ExampleProps = {
  variant: string
  initial?: string
  error?: string
  disabled?: boolean
}

function Example({ variant, initial = '', error, disabled }: ExampleProps) {
  const [value, setValue] = useState(initial)

  return (
    <Variant name={variant}>
      <NoteField
        label="Note"
        value={value}
        onValueChange={setValue}
        maxLength={1000}
        error={error}
        disabled={disabled}
      />
    </Variant>
  )
}

export default function NoteFieldPreview() {
  return (
    <>
      <Example variant="Filled" initial={sample} />
      <Example variant="Empty" />
      <Example
        variant="Error"
        initial={sample}
        error="Couldn't save the note"
      />
      <Example variant="Disabled" initial={sample} disabled />
      <Example variant="Disabled, empty" disabled />
      <Example
        variant="Long text"
        initial={`${sample} The dog is friendly but barks at the door, so knock and wait.\n\nParks in space 4. Asked about renewing for another year in March.\nhttps://example.com/a-very-long-link-without-any-spaces-that-has-to-break-somewhere`}
      />
    </>
  )
}
