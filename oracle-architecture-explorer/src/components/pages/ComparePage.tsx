import { useExplorerStore } from '../../store/useExplorerStore'
import { useModule } from '../../modules/useModule'
import { PageShell } from './PageShell'

/** Side-by-side comparisons of commonly confused concepts. */
export function ComparePage() {
  const openScenario = useExplorerStore((s) => s.openScenario)
  const { comparisons: COMPARISONS, text } = useModule()
  return (
    <PageShell title="Compare" intro={text.compareIntro ?? ''}>
      <div className="space-y-12">
        {COMPARISONS.map((c) => (
          <section key={c.id}>
            <h3 className="mb-4 text-2xl font-semibold text-white">{c.title}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {[c.left, c.right].map((side) => (
                <div key={side.title} className="rounded-xl border bg-[#0d1530]/80 p-5" style={{ borderColor: `${side.color}55` }}>
                  <h4 className="text-lg font-semibold" style={{ color: side.color }}>
                    {side.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-300">{side.summary}</p>
                  {side.watch && (
                    <button
                      type="button"
                      onClick={() => openScenario(side.watch!.scenarioId, { options: side.watch!.options as Record<string, boolean>, play: true })}
                      className="mt-3 rounded-md border px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-white/10"
                      style={{ borderColor: `${side.color}88` }}
                    >
                      ▶ {side.watch.label}
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="bg-white/[0.04] text-left text-xs uppercase tracking-wider text-slate-400">
                    <th className="w-1/5 px-4 py-2.5 font-semibold">Aspect</th>
                    <th className="px-4 py-2.5 font-semibold" style={{ color: c.left.color }}>
                      {c.left.title}
                    </th>
                    <th className="px-4 py-2.5 font-semibold" style={{ color: c.right.color }}>
                      {c.right.title}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {c.rows.map((r) => (
                    <tr key={r.aspect} className="border-t border-white/5 align-top">
                      <td className="px-4 py-2.5 font-medium text-slate-300">{r.aspect}</td>
                      <td className="px-4 py-2.5 text-slate-200">{r.left}</td>
                      <td className="px-4 py-2.5 text-slate-200">{r.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 rounded-lg border border-violet-400/30 bg-violet-500/[0.08] p-3 text-sm text-slate-200">
              <b className="text-violet-300">Takeaway: </b>
              {c.takeaway}
            </p>
          </section>
        ))}
      </div>
    </PageShell>
  )
}
