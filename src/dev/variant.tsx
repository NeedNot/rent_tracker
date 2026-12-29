import type { ReactNode } from 'react'

type VariantProps = {
  name: string
  children: ReactNode
}

export default function Variant({ name, children }: VariantProps) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="type-caption text-secondary">{name}</h2>
      {children}
    </section>
  )
}
