import type { ReactNode } from 'react'
import CardSection from '../../../components/ui/card-section'
import { ItemGroup } from '../../../components/ui/item'

type GroupListProps = {
  children: ReactNode
}

export default function GroupList({ children }: GroupListProps) {
  return (
    <CardSection title="Groups">
      <ItemGroup render={<ul />}>{children}</ItemGroup>
    </CardSection>
  )
}
