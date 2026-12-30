import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import TabLayout from '../components/layouts/tab-layout'

const devRoutes = import.meta.env.DEV
  ? [
      {
        path: 'dev/:name?',
        lazy: async () => ({
          Component: (await import('../dev/gallery')).default,
        }),
      },
    ]
  : []

const router = createBrowserRouter([
  {
    Component: TabLayout,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./routes/groups')).default,
        }),
      },
      {
        path: 'groups/:groupId',
        lazy: async () => ({
          Component: (await import('./routes/group')).default,
        }),
      },
    ],
  },
  ...devRoutes,
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
