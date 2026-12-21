import { useModule } from '../../modules/useModule'

/** Colour legend + controls hint over the 3D canvas. */
export function Legend() {
  const { legend } = useModule()
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-40 flex flex-col gap-2 rounded-lg border border-white/10 bg-[#0a1024]/75 px-3 py-2 text-[11px] text-slate-300 backdrop-blur">
      <div className="flex flex-wrap gap-3">
        {legend.map((i) => (
          <span key={i.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: i.color, boxShadow: `0 0 8px ${i.color}` }} />
            {i.label}
          </span>
        ))}
      </div>
      <div className="text-[10px] text-slate-500">Drag to rotate · Scroll to zoom · Right-drag to pan · Click a part to inspect</div>
    </div>
  )
}
