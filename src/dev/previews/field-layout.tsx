import { Select } from '@base-ui/react/select'
import FieldFrame from '../../components/ui/field-frame'
import FieldLayout, {
  type FieldLayoutProps,
} from '../../components/ui/field-layout'
import Variant from '../variant'

// around a Select's button, kept closed; Field and Currency Field show it around an input
function Example(props: FieldLayoutProps) {
  return (
    <FieldLayout nativeLabel={false} {...props}>
      <Select.Root value="5 days" open={false}>
        <Select.Trigger
          render={<FieldFrame variant="line" render={<button />} />}
          className="type-body-strong data-disabled:text-disabled h-11 text-left"
        >
          <Select.Value />
        </Select.Trigger>
      </Select.Root>
    </FieldLayout>
  )
}

export default function FieldLayoutPreview() {
  return (
    <>
      <Variant name="Label only">
        <Example label="Days of grace" />
      </Variant>
      <Variant name="Hint">
        <Example label="Days of grace" hint="Shown on the statement" />
      </Variant>
      <Variant name="Error, in place of the hint">
        <Example
          label="Days of grace"
          hint="Shown on the statement"
          error="Choose the days of grace"
        />
      </Variant>
      <Variant name="Disabled">
        <Example label="Days of grace" hint="Shown on the statement" disabled />
      </Variant>
      <Variant name="Side by side in a flex row">
        <div className="flex gap-4">
          <Example label="Late fee" hint="Charged once a month" />
          <Example label="Days of grace" />
        </div>
      </Variant>
      <Variant name="Side by side in a grid: the rules line up">
        <div className="grid grid-cols-2 gap-x-4">
          <Example label="Late fee" />
          <Example
            label="Days of grace before the late fee is charged"
            error="Choose at least one day"
          />
        </div>
      </Variant>
    </>
  )
}
