import { oracleModule } from './oracle'
import { postgresModule } from './postgres'
import type { ModuleId, ModulePack, ModuleView } from './types'

export const modules: Record<ModuleId, ModulePack> = {
  oracle: oracleModule,
  postgres: postgresModule,
}
export const MODULE_IDS = Object.keys(modules) as ModuleId[]

/**
 * The active module. Only one module is shown at a time and the app remounts
 * when it changes, so non-React code (animation paths, store helpers) can
 * read it directly.
 */
let current: ModulePack = modules[moduleFromHash(typeof window === 'undefined' ? '' : window.location.hash).moduleId]

export function getModule(): ModulePack {
  return current
}

export function setActiveModule(id: ModuleId) {
  current = modules[id]
}

/**
 * URL hash → module + page.
 * Oracle keeps its original hashes (#explorer, #glossary...); other modules use
 * #/<module>/<page>, e.g. #/postgres/explorer. "#/postgres" alone is its home page.
 */
export function moduleFromHash(hash: string): { moduleId: ModuleId; view: ModuleView | 'home'; sub: string | null } {
  const h = hash.replace(/^#/, '')
  for (const id of MODULE_IDS) {
    const prefix = modules[id].hashPrefix
    if (!prefix) continue
    if (h === prefix || h.startsWith(prefix + '/')) {
      // "labs/mvcc" → page "labs", sub "mvcc"
      const [pagePart, sub = null] = h.slice(prefix.length + 1).split('/') as [string, string?]
      const page = pagePart as ModuleView
      const known = modules[id].pages.includes(page)
      return { moduleId: id, view: known ? page : 'home', sub: known ? sub : null }
    }
  }
  const page = h as ModuleView
  return { moduleId: 'oracle', view: modules.oracle.pages.includes(page) ? page : 'home', sub: null }
}

export function hashFor(moduleId: ModuleId, view: ModuleView | 'home', sub: string | null = null): string {
  const prefix = modules[moduleId].hashPrefix
  if (!prefix) return view === 'home' ? '' : `#${view}`
  if (view === 'home') return `#${prefix}`
  return sub ? `#${prefix}/${view}/${sub}` : `#${prefix}/${view}`
}
