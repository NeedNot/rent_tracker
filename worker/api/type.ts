import type { Db } from '../db/index.ts'

export type AppEnv = {
  Bindings: Env
  Variables: {
    userId: string
    db: Db
  }
}
