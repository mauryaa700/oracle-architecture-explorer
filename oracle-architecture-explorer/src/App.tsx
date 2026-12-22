import { Fragment, lazy, Suspense, useEffect, useState } from 'react'
import { CanvasControls } from './components/ui/CanvasControls'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { Hud } from './components/ui/Hud'
import { Landing } from './components/ui/Landing'
import { Legend } from './components/ui/Legend'
import { SidePanel } from './components/ui/SidePanel'
import { StepCaption } from './components/ui/StepCaption'
import { Timeline } from './components/ui/Timeline'
import { TopBar } from './components/ui/TopBar'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useScenarioPlayer } from './hooks/useScenarioPlayer'
import { useExplorerStore } from './store/useExplorerStore'
import { getModule, hashFor, moduleFromHash } from './modules/active'

// Heavy or secondary parts are split into their own chunks and loaded on demand:
// the 3D scene (three.js + R3F + drei) is never downloaded on the 2D/mobile path.
const Scene = lazy(() => import('./components/3d/Scene'))
const Diagram2D = lazy(() => import('./components/2d/Diagram2D'))
const LearningPathPage = lazy(() => import('./components/pages/LearningPathPage').then((m) => ({ default: m.LearningPathPage })))
const ComparePage = lazy(() => import('./components/pages/ComparePage').then((m) => ({ default: m.ComparePage })))
const GlossaryPage = lazy(() => import('./components/pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })))
const LabsPage = lazy(() => import('./components/labs/LabsPage').then((m) => ({ default: m.LabsPage })))
const PageInspector = lazy(() => import('./components/ui/PageInspector').then((m) => ({ default: m.PageInspector })))

export default function App() {
  useScenarioPlayer()
  useKeyboardShortcuts()
  useHashRoute()
  const view = useExplorerStore((s) => s.view)
  const renderMode = useExplorerStore((s) => s.renderMode)
  const stepIndex = useExplorerStore((s) => s.stepIndex)
  const moduleId = useExplorerStore((s) => s.moduleId)
  const hasPages = !!getModule().pages8k
  const hero = view === 'home'
  const [keep3d, setKeep3d] = useState(renderMode === '3d')
  useEffect(() => {
    if (renderMode === '3d') setKeep3d(true)
  }, [renderMode])
  const explorerVisible = view === 'explorer' || hero

  useEffect(() => {
    // Remove the static loading screen from index.html once React has painted.
    document.getElementById('boot-loader')?.remove()
  }, [])

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top,#1a2550_0%,#0a1024_45%,#05070f_100%)] font-sans">
      <button
        type="button"
        onClick={() => document.getElementById('main-panel')?.focus()}
        className="sr-only-focusable absolute left-2 top-2 z-[60] rounded bg-sky-500 px-3 py-2 text-sm font-semibold text-slate-950"
      >
        Skip to step details
      </button>
      <TopBar />
      {/* Everything below remounts when the module changes, so each module starts from a clean scene. */}
      <Fragment key={moduleId}>
      <Suspense fallback={<PageLoader />}>
        {view === 'learning-path' && <LearningPathPage />}
        {view === 'compare' && <ComparePage />}
        {view === 'glossary' && <GlossaryPage />}
        {view === 'labs' && <LabsPage />}
      </Suspense>
      {/* The explorer stays mounted (hidden) on other pages so the 3D scene isn't rebuilt. */}
      <div
        className={
          explorerVisible ? `flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden ${hero ? 'hero-mode' : ''}` : 'hidden'
        }
      >
        <main className={`relative flex min-w-0 flex-col md:flex-1 ${hero ? 'flex-1' : 'h-[64vh] shrink-0 md:h-auto'}`}>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {/* Once the 3D scene has mounted it stays mounted (paused and hidden) when switching to 2D,
                because tearing down a WebGL canvas with HTML labels mid-frame is fragile. */}
            {(renderMode === '3d' || keep3d) && (
              <div className={renderMode === '3d' ? 'absolute inset-0' : 'hidden'}>
                <ErrorBoundary
                  onError={() => useExplorerStore.getState().setRenderMode('2d', '3D graphics could not start on this device', false)}
                  fallback={<SceneLoader text="Switching to the 2D view…" />}
                >
                  <Suspense fallback={<SceneLoader text="Loading the 3D architecture…" />}>
                    <Scene />
                  </Suspense>
                </ErrorBoundary>
              </div>
            )}
            {renderMode === '2d' && (
              <Suspense fallback={<SceneLoader text="Loading the diagram…" />}>
                <Diagram2D />
              </Suspense>
            )}
            {hero ? (
              <Landing />
            ) : (
              <>
                <Hud />
                <CanvasControls />
                {stepIndex < 0 && <Legend />}
                <StepCaption />
                {hasPages && (
                  <Suspense fallback={null}>
                    <PageInspector />
                  </Suspense>
                )}
              </>
            )}
          </div>
          {!hero && <Timeline />}
        </main>
        {!hero && <SidePanel />}
      </div>
      </Fragment>
    </div>
  )
}

function SceneLoader({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-400" role="status">
      <div className="flex items-center gap-3">
        <span className="h-3 w-3 animate-ping rounded-full bg-sky-400" />
        {text}
      </div>
    </div>
  )
}

function PageLoader() {
  return (
    <div className="flex flex-1 items-center justify-center text-sm text-slate-400" role="status">
      Loading…
    </div>
  )
}

/**
 * Keeps the module and page in the URL hash so they can be bookmarked:
 * Oracle keeps #explorer, #learning-path, #compare, #glossary; PostgreSQL uses #/postgres/explorer and so on.
 */
function useHashRoute() {
  const view = useExplorerStore((s) => s.view)
  const moduleId = useExplorerStore((s) => s.moduleId)
  const labId = useExplorerStore((s) => s.labId)
  useEffect(() => {
    const apply = () => {
      const r = moduleFromHash(window.location.hash)
      const st = useExplorerStore.getState()
      if (r.moduleId !== st.moduleId) st.setModule(r.moduleId, r.view)
      else if (r.view !== st.view) st.setView(r.view)
      if (r.view === 'labs' && r.sub !== useExplorerStore.getState().labId) useExplorerStore.getState().openLab(r.sub)
    }
    apply()
    window.addEventListener('hashchange', apply)
    return () => window.removeEventListener('hashchange', apply)
  }, [])
  useEffect(() => {
    document.title = getModule().title
    const want = hashFor(moduleId, view, view === 'labs' ? labId : null)
    if (window.location.hash !== want) {
      try {
        history.replaceState(null, '', want || window.location.pathname + window.location.search)
      } catch {
        /* sandboxed frame */
      }
    }
  }, [view, moduleId, labId])
}
