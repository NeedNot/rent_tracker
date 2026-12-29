import FieldFrame from '../../components/ui/field-frame'
import Variant from '../variant'

const variants = ['line', 'box'] as const

const input = 'w-full min-w-0 bg-transparent'

export default function FieldFramePreview() {
  return (
    <>
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: empty, rest`}>
          <FieldFrame variant={variant} className="h-11 w-30" />
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: input and clear button`}>
          <FieldFrame variant={variant} className="h-13 gap-2.5 px-4">
            <input aria-label="Name" defaultValue="Maple" className={input} />
            <button type="button" className="focus-ring type-caption-strong">
              Clear
            </button>
          </FieldFrame>
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: aria-invalid input`}>
          <FieldFrame variant={variant} className="h-13 px-4">
            <input
              aria-label="Email"
              aria-invalid
              defaultValue="sam@"
              className={input}
            />
          </FieldFrame>
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: data-invalid`}>
          <FieldFrame variant={variant} data-invalid="" className="h-13 px-4">
            Invalid
          </FieldFrame>
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: disabled input`}>
          <FieldFrame variant={variant} className="h-13 px-4">
            <input
              aria-label="Unit"
              disabled
              defaultValue="Unit 2"
              className={`${input} text-disabled`}
            />
          </FieldFrame>
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: button`}>
          <FieldFrame
            variant={variant}
            render={<button type="button" />}
            className="min-h-13 px-4 py-2 text-left"
          >
            The apartment above the bakery on North Sycamore Avenue, rear
            entrance
          </FieldFrame>
        </Variant>
      ))}
      {variants.map((variant) => (
        <Variant key={variant} name={`${variant}: disabled button`}>
          <FieldFrame
            variant={variant}
            render={<button type="button" disabled />}
            className="text-disabled h-13 px-4"
          >
            Cash
          </FieldFrame>
        </Variant>
      ))}
    </>
  )
}
