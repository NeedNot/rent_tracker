import { useLocation, useNavigate } from 'react-router'

// for a popup on a child route: going back keeps it out of the browser's history
export const useClosePopup = (screenBehind: string) => {
  const navigate = useNavigate()
  const openedDirectly = useLocation().key === 'default'
  return () =>
    openedDirectly ? navigate(screenBehind, { replace: true }) : navigate(-1)
}
