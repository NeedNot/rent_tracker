import type { Db } from '../db/index.ts'

export type AppEnv = {
  Bindings: Env
  Variables: {
    accountId: string
    db: Db
  }
}
