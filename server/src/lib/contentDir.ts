import { existsSync } from 'fs'
import { dirname, join, resolve } from 'path'
import { fileURLToPath } from 'url'


const HERE = dirname(fileURLToPath(import.meta.url))

/**
 * Resolve `<root>/content` reliably in both dev (`tsx`) and prod (`dist/`),
 * regardless of the working directory the server is started from.
 */
function resolveContentDir(): string {
  if (process.env.CONTENT_DIR) return resolve(process.env.CONTENT_DIR)

  let dir = HERE
  for (let i = 0; i < 8; i++) {
    const candidate = join(dir, 'content')
    if (existsSync(candidate)) return candidate
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }

  return join(HERE, '..', '..', '..', 'content')
}

export const CONTENT_DIR = resolveContentDir()
