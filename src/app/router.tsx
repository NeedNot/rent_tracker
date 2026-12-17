import { createBrowserRouter, redirect } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import MainLayout from '../components/layouts/main-layout'

const router = createBrowserRouter([
  {
    Component: MainLayout,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import('./routes/index')).default,
        }),
      },
      {
        path: 'groups',
        loader: () => redirect('/'),
      },
      {
        path: 'groups/:groupId',
        lazy: async () => ({
          Component: (await import('./routes/group')).default,
        }),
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
        path: 'tenants/:tenantId/leases',
        lazy: async () => ({
          Component: (await import('./routes/leases')).default,
        }),
      },
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} />
}
