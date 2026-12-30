type GroupHeadingProps = {
  name: string
  address: string | null
}

export default function GroupHeading({ name, address }: GroupHeadingProps) {
  return (
    <div className="flex flex-col gap-2.5 wrap-anywhere">
      <h1 className="type-title-lg">{name}</h1>
      {address && <p className="text-secondary">{address}</p>}
    </div>
  )
}
