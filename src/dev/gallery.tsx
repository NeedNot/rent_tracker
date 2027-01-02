import type { ComponentType } from 'react'
import { Link, useParams } from 'react-router'
import AccountSwitcher from './account-switcher'

// development only: /dev switches accounts and lists the components, /dev/button shows one in all its variants
const previews = import.meta.glob<{ default: ComponentType }>(
  './previews/*.tsx',
  { eager: true },
)

export default function Gallery() {
  const { name } = useParams()
  const Preview = previews[`./previews/${name}.tsx`]?.default

  if (Preview)
    return (
      <div className="flex flex-col gap-6 px-4 py-6">
        <Preview />
      </div>
    )

  return (
    <div className="flex flex-col gap-6 px-4 py-6">
      <AccountSwitcher />
      <ul className="flex flex-col gap-3">
        {Object.keys(previews).map((path) => {
          const file = path.slice('./previews/'.length, -'.tsx'.length)
          return (
            <li key={path}>
              <Link to={`/dev/${file}`} className="type-body-link">
                {file}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
