import CurrencyInput from '../../../components/ui/currency-input'
import Field, {
  FieldContent,
  FieldLabel,
  FieldGroup,
} from '../../../components/ui/field'
import CardSection from '../../../components/ui/card-section'

type DepositSectionProps = {
  id: string
  value: string
  onChange: (value: string) => void
}

export default function DepositSection({
  id,
  value,
  onChange,
}: DepositSectionProps) {
  return (
    <CardSection level={3} id={id} title="Deposit" hint="Optional">
      <FieldGroup>
        <Field>
          <FieldContent>
            <FieldLabel htmlFor={`${id}-amount`}>Amount held</FieldLabel>
          </FieldContent>
          <CurrencyInput
            id={`${id}-amount`}
            value={value}
            onChange={onChange}
          />
        </Field>
      </FieldGroup>
    </CardSection>
  )
}
