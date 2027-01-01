import type { ComponentType } from 'react'
import { createBrowserRouter, Outlet } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import TabLayout from '../components/layouts/tab-layout'

// for a screen with popups as child routes: it stays as it was while one is open over it
const withPopups = (Screen: ComponentType) => () => (
  <>
    <Screen />
    <Outlet />
  </>
)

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
        path: '/',
        lazy: async () => ({
          Component: withPopups((await import('./routes/groups')).default),
        }),
        children: [
          {
            path: 'groups/new',
            lazy: async () => ({
              Component: (await import('./routes/new-group')).default,
            }),
          },
        ],
      },
      {
        path: 'groups/:groupId',
        lazy: async () => ({
          Component: withPopups((await import('./routes/group')).default),
        }),
        children: [
          {
            path: 'tenants/new',
            lazy: async () => ({
              Component: (await import('./routes/new-tenant')).default,
            }),
          },
        ],
      },
      {
        path: 'tenants/:tenantId',
        lazy: async () => ({
          Component: (await import('./routes/tenant')).default,
        }),
      },
      {
        path: 'tenants/:tenantId/ledger',
        lazy: async () => ({
          Component: (await import('./routes/ledger')).default,
        }),
      },
      {
        path: 'tenants/:tenantId/rent',
        lazy: async () => ({
          Component: (await import('./routes/rent')).default,
        }),
        children: [
          {
            path: 'edit',
            lazy: async () => ({
              Component: (await import('./routes/edit-leases')).default,
            }),
          },
        ],
      },
    ],
  },
  ...devRoutes,
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
