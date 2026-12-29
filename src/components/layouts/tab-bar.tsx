import {
  ArrowsDownUpIcon,
  BuildingsIcon,
  ChartBarIcon,
} from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
import { cn } from '../../lib/utils'

const tabs = [
  { to: '/', label: 'Groups', Icon: BuildingsIcon },
  { to: '/activity', label: 'Activity', Icon: ArrowsDownUpIcon },
  { to: '/reports', label: 'Reports', Icon: ChartBarIcon },
]

export default function TabBar() {
  return <TabLinks path={useLocation().pathname} />
}

// apart from TabBar so that the preview can show each active tab
export function TabLinks({ path }: { path: string }) {
  const page = path.replace(/(?<=.)\/+$/, '')
  // groups is home: tenants and everything else without a tab of its own live under it
  const active =
    tabs.slice(1).find(({ to }) => page === to || page.startsWith(`${to}/`)) ??
    tabs[0]

  return (
    <nav
      aria-label="Main"
      className="border-subtle bg-page flex border-t px-4 pt-1.25 pb-[max(--spacing(5),env(safe-area-inset-bottom))]"
    >
      {tabs.map(({ to, label, Icon }) => {
        const selected = to === active.to
        return (
          <Link
            key={to}
            to={to}
            aria-current={
              selected ? (page === to ? 'page' : 'true') : undefined
            }
            className={cn(
              'press-quiet focus-ring-inside flex min-h-13 min-w-0 flex-1 flex-col items-center justify-center gap-0.75',
              selected ? 'type-caption-strong' : 'type-caption text-secondary',
            )}
          >
            <Icon
              aria-hidden
              size={22}
              weight="bold"
              className={cn('text-primary', !selected && 'opacity-66')}
            />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
