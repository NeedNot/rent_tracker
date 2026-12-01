import { Outlet } from 'react-router'

export default function MainLayout() {
  return (
    // mobile only for now
    <div className="m-auto max-w-xl">
      <Outlet />
    </div>
  )
}
