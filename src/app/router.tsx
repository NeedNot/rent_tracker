import { createBrowserRouter, redirect } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import MainLayout from '../components/layouts/main-layout'
import PaymentSheets from '../features/payments/components/payment-sheets'

const router = createBrowserRouter([
  {
    Component: AppLayout,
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

// sheets opened from many screens live here, so they outlast the rows that open them
function AppLayout() {
  return (
    <>
      <MainLayout />
      <PaymentSheets />
    </>
  )
}

export default function AppRouter() {
  return <RouterProvider router={router} />
}
