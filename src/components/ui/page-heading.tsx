type PageHeadingProps = {
  title: string
  // under it in gray, such as a group's address
  line?: string | null
}

export default function PageHeading({ title, line }: PageHeadingProps) {
  return (
    <div className="flex flex-col gap-2.5 wrap-anywhere">
      <h1 className="type-title-lg">{title}</h1>
      {line && <p className="text-secondary">{line}</p>}
    </div>
  )
}
