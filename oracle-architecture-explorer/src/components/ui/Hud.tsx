import { getModule } from '../../modules/active'
import { useModule } from '../../modules/useModule'
import { getWorldState, useExplorerStore } from '../../store/useExplorerStore'
import type { BlockState } from '../../types'

const BLOCK_LABEL: Record<BlockState, { text: string; color: string }> = {
  absent: { text: 'not in cache', color: '#64748b' },
  present: { text: 'clean (cached)', color: '#4f9dff' },
  loaded: { text: 'just read from disk', color: '#35d07f' },
  hit: { text: 'found in cache', color: '#35d07f' },
  dirty: { text: 'DIRTY (changed in memory)', color: '#ff3b4e' },
  written: { text: 'clean (written by DBWn)', color: '#4f9dff' },
}

const STATUS_COLOR: Record<string, string> = {
  OPEN: '#35d07f',
  MOUNTED: '#fbbf24',
  STARTED: '#60a5fa',
  NOMOUNT: '#60a5fa',
  SHUTDOWN: '#94a3b8',
  CRASHED: '#ff3b4e',
  'OPENING: recovery': '#fbbf24',
}

/** Live counters over the 3D view. Oracle keeps its original HUD; other modules list their own counters. */
export function Hud() {
  const m = useModule()
  return m.hud === 'oracle' ? <OracleHud /> : <CounterHud />
}

/** Oracle: SCN, current redo group, EMP block state, log mode. */
function OracleHud() {
  const scenarioId = useExplorerStore((s) => s.scenarioId)
  const scn = useExplorerStore((s) => getWorldState(s).scn)
  const group = useExplorerStore((s) => getWorldState(s).currentRedoGroup)
  const seq = useExplorerStore((s) => getWorldState(s).logSequence)
  const block = useExplorerStore((s) => getWorldState(s).block)
  const archivelog = useExplorerStore((s) => s.options.archivelog)
  const status = useExplorerStore((s) => getWorldState(s).instanceStatus)
  const scenario = getModule().scenarioById[scenarioId]
  const showsBlock =
    scenario.initialState?.block !== undefined ||
    scenario.steps.some((st) => st.effects?.block || st.highlight.includes('bufferCache') || st.packetPath.includes('bufferCache'))
  const showsLogMode = scenario.steps.some((st) => st.condition === 'archivelog' || st.condition === 'noarchivelog')

  if (scn === undefined && group === undefined && status === undefined) return null
  const b = BLOCK_LABEL[block]

  return (
    <div className="pointer-events-none absolute left-3 top-3 z-40 flex flex-col gap-1.5 rounded-lg border border-white/10 bg-[#0a1024]/80 px-3 py-2.5 font-mono text-[11px] text-slate-300 backdrop-blur">
      {status !== undefined && (
        <div className="flex items-baseline gap-2">
          <span className="w-24 text-slate-500">Instance</span>
          <span className="font-bold" style={{ color: STATUS_COLOR[status] ?? '#e2e8f0' }}>
            {status}
          </span>
        </div>
      )}
      {scn !== undefined && (
        <div className="flex items-baseline gap-2">
          <span className="w-24 text-slate-500">SCN</span>
          <span key={scn} className="animate-[pulse_1s_ease-out_1] text-base font-bold tabular-nums text-yellow-300">
            {scn.toLocaleString('en-US')}
          </span>
        </div>
      )}
      {group !== undefined && (
        <div className="flex items-baseline gap-2">
          <span className="w-24 text-slate-500">Current redo</span>
          <span className="font-semibold text-emerald-300">
            Group {group}
            {seq !== undefined && <span className="text-slate-400"> · seq {seq}</span>}
          </span>
        </div>
      )}
      {showsBlock && (
        <div className="flex items-baseline gap-2">
          <span className="w-24 text-slate-500">EMP block</span>
          <span className="font-semibold" style={{ color: b.color }}>
            {b.text}
          </span>
        </div>
      )}
      {showsLogMode && (
        <div className="flex items-baseline gap-2">
          <span className="w-24 text-slate-500">Log mode</span>
          <span className={`font-semibold ${archivelog ? 'text-emerald-300' : 'text-red-300'}`}>{archivelog ? 'ARCHIVELOG' : 'NOARCHIVELOG'}</span>
        </div>
      )}
    </div>
  )
}

/** Module-defined counters (LSN, backends...) and the state of the followed block in each buffer grid. */
function CounterHud() {
  const m = useModule()
  const counters = useExplorerStore((s) => getWorldState(s).counters)
  const buffers = useExplorerStore((s) => getWorldState(s).buffers)
  const scenarioId = useExplorerStore((s) => s.scenarioId)
  const started = useExplorerStore((s) => s.stepIndex >= 0)
  if (m.hud === 'oracle' || !started) return null
  const scenario = m.scenarioById[scenarioId]
  const shownCounters = m.hud.counters.filter((c) => counters[c.key] !== undefined)
  // Only show a buffer row when the scenario is about that grid.
  const shownBuffers = m.hud.buffers.filter(
    (b) => buffers[b.stateKey] !== undefined && scenario?.steps.some((st) => st.effects?.buffers?.[b.stateKey] !== undefined),
  )
  if (shownCounters.length === 0 && shownBuffers.length === 0) return null

  return (
    <div className="pointer-events-none absolute left-3 top-3 z-40 flex max-sm:hidden flex-col gap-1.5 rounded-lg border border-white/10 bg-[#0a1024]/80 px-3 py-2.5 font-mono text-[11px] text-slate-300 backdrop-blur">
      {m.hud.title && <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{m.hud.title}</div>}
      {shownCounters.map((c) => {
        const v = counters[c.key]
        return (
          <div key={c.key} className="flex items-baseline gap-2">
            <span className="w-28 text-slate-500">{c.label}</span>
            <span key={String(v)} className={`font-bold tabular-nums ${c.pulse ? 'animate-[pulse_1s_ease-out_1]' : ''} ${c.className ?? 'text-slate-100'}`}>
              {typeof v === 'number' ? v.toLocaleString('en-US') : v}
            </span>
          </div>
        )
      })}
      {shownBuffers.map((b) => {
        const st = b.states[buffers[b.stateKey]]
        return (
          <div key={b.stateKey} className="flex items-baseline gap-2">
            <span className="w-28 text-slate-500">{b.label}</span>
            <span className="font-semibold" style={{ color: st?.color ?? '#e2e8f0' }}>
              {st?.text ?? buffers[b.stateKey]}
            </span>
          </div>
        )
      })}
    </div>
  )
}
