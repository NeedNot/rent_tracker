// Until the app is released there is one migration. This makes it again when the tables changed,
// then starts the local database over with sample data. A running dev server picks it up.
import { execFileSync } from 'node:child_process'
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getPlatformProxy } from 'wrangler'
import { createDb } from '../worker/db/index.ts'
import { seed } from '../worker/db/seed.ts'
import { today } from '../worker/utils/today.ts'

const run = (...command: string[]) =>
  execFileSync('npx', command, {
    stdio: ['ignore', 'ignore', 'inherit'],
    // wrangler applies migrations without asking
    env: { ...process.env, CI: '1' },
  })

const makeMigration = () => {
  const fresh = mkdtempSync(join(tmpdir(), 'rent-tracker-migrations-'))
  const file = '0000_init.sql'
  run(
    'drizzle-kit',
    'generate',
    '--dialect=sqlite',
    '--schema=./worker/db/schema.ts',
    `--out=${fresh}`,
    '--name=init',
  )
  appendFileSync(
    join(fresh, file),
    `--> statement-breakpoint\n${readFileSync('scripts/lease-triggers.sql', 'utf8')}`,
  )

  // drizzle gives every snapshot a new id, so the files only change when the SQL does
  const saved = join('migrations', file)
  const changed =
    !existsSync(saved) ||
    readFileSync(saved, 'utf8') !== readFileSync(join(fresh, file), 'utf8')
  if (changed) {
    rmSync('migrations', { recursive: true, force: true })
    cpSync(fresh, 'migrations', { recursive: true })
  }
  rmSync(fresh, { recursive: true })
  console.log(changed ? 'Made a new migration' : 'The migration is up to date')
}

// a table can only go once no other table points to it
const unusedTables = `
  SELECT name FROM sqlite_master
  WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'
    AND name NOT IN (
      SELECT parent."table"
      FROM sqlite_master AS child, pragma_foreign_key_list(child.name) AS parent
    )`

const dropTables = async (d1: D1Database) => {
  while (true) {
    const { results } = await d1.prepare(unusedTables).all<{ name: string }>()
    if (results.length === 0) return
    await d1.batch(
      results.map(({ name }) => d1.prepare(`DROP TABLE "${name}"`)),
    )
  }
}

makeMigration()
const proxy = await getPlatformProxy<Env>({ remoteBindings: false })
try {
  await dropTables(proxy.env.db)
  run('wrangler', 'd1', 'migrations', 'apply', 'rent-tracker', '--local')
  await seed(createDb(proxy.env.db), today('America/Chicago'))
  console.log('The local database has fresh sample data')
} finally {
  await proxy.dispose()
}
