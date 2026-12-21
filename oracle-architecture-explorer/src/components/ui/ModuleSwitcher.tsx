import { MODULE_IDS, modules } from '../../modules/active'
import type { ModuleId } from '../../modules/types'
import { useExplorerStore } from '../../store/useExplorerStore'

/** Oracle / PostgreSQL switch in the top bar. Keeps the current page when the other module has it. */
export function ModuleSwitcher() {
  const moduleId = useExplorerStore((s) => s.moduleId)
  const view = useExplorerStore((s) => s.view)
  const pick = (id: ModuleId) => {
    const target = modules[id]
    const keep = view !== 'home' && target.pages.includes(view)
    useExplorerStore.getState().setModule(id, keep ? view : 'home')
  }
  return (
    <div role="radiogroup" aria-label="Database" className="flex items-center rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
      {MODULE_IDS.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={moduleId === id}
          onClick={() => pick(id)}
          className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition ${
            moduleId === id ? (id === 'postgres' ? 'bg-sky-400/25 text-sky-100' : 'bg-rose-400/20 text-rose-100') : 'text-slate-400 hover:bg-white/10 hover:text-slate-100'
          }`}
        >
          {modules[id].shortName}
        </button>
      ))}
    </div>
  )
}
