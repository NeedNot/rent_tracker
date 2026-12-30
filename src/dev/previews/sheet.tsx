import { useState, type ReactNode } from 'react'
import Button from '../../components/ui/button'
import Sheet from '../../components/ui/sheet'
import Variant from '../variant'

type OpenerProps = {
  label: string
  title: string
  description?: string
  children: ReactNode
}

function Opener({ label, title, description, children }: OpenerProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Sheet
        title={title}
        description={description}
        open={open}
        onOpenChange={setOpen}
      >
        {children}
      </Sheet>
    </>
  )
}

export default function SheetPreview() {
  return (
    <>
      <Variant name="With a description">
        <Opener
          label="Archive"
          title="Archive Maple Court?"
          description="Dana Whitfield, 3B"
        >
          <Button>Archive</Button>
        </Opener>
      </Variant>
      <Variant name="No description">
        <Opener label="Title only" title="Payment">
          <p>Its contents go here.</p>
        </Opener>
      </Variant>
      <Variant name="Long texts, scrolls">
        <Opener
          label="Long"
          title="Archive Bartholomew Featherstonehaugh Apartments?"
          description="Bartholomew Featherstonehaugh-Cholmondeley, Unit 1204B, The Old Schoolhouse"
        >
          {Array.from({ length: 30 }, (_, index) => (
            <p key={index}>Line {index + 1}</p>
          ))}
          <Button>Archive</Button>
        </Opener>
      </Variant>
    </>
  )
}
