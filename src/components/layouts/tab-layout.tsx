import { Outlet, ScrollRestoration } from 'react-router'
import TabBar from './tab-bar'

export default function TabLayout() {
  return (
    // mobile only for now
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <main className="flex-1 pt-[env(safe-area-inset-top)] pb-6">
        <Outlet />
      </main>
      <div className="sticky bottom-0 z-10">
        <TabBar />
      </div>
      <ScrollRestoration />
    </div>
  )
}
