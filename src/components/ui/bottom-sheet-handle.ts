import { Drawer } from '@base-ui/react/drawer'

// opens one shared sheet from triggers anywhere in the app
export type BottomSheetHandle<Payload> = Drawer.Handle<Payload>

export const createBottomSheetHandle = <
  Payload,
>(): BottomSheetHandle<Payload> => Drawer.createHandle<Payload>()
