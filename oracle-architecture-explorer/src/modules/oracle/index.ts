import type { ModulePack } from '../types'
import { comparisons } from './data/compare'
import { componentById, components, connections } from './data/components'
import { glossary } from './data/glossary'
import { DEFAULT_CAMERA, LAYER_Y } from './data/layout'
import { learningPath, PASS_SCORE } from './data/learningPath'
import { quizzes } from './data/quizzes'
import { optionsUsedBy, resolveSteps, scenarioById, scenarios } from './data/scenarios'
import { classifySql, PLAYGROUND_EXAMPLES } from './sqlParser'

/**
 * The original Oracle Architecture Explorer as a module pack. The data files
 * are unchanged; this file only gathers them and the few texts that used to
 * live inside the components.
 */
export const oracleModule: ModulePack = {
  id: 'oracle',
  title: 'Oracle Architecture Explorer',
  shortName: 'Oracle',
  hashPrefix: '',
  pages: ['explorer', 'learning-path', 'compare', 'glossary'],

  components,
  componentById,
  connections,
  scenarios,
  scenarioById,
  resolveSteps,
  optionsUsedBy,
  options: [
    {
      key: 'sharedServer',
      label: 'Shared Server mode (dispatchers)',
      title: 'On: dispatchers + shared server processes. Off: dedicated server process per connection.',
    },
    {
      key: 'archivelog',
      label: 'ARCHIVELOG mode',
      title: 'On: ARCn archives filled redo groups. Off: NOARCHIVELOG, filled groups are simply overwritten.',
    },
    {
      key: 'softParse',
      label: 'Simulate: statement already parsed (soft parse)',
      title: 'On: the cursor is found in the library cache. Off: hard parse.',
    },
    {
      key: 'cacheHit',
      label: 'Simulate: block already in cache (cache hit)',
      title: 'On: skip the disk read. Off: the block is read from the data file.',
    },
  ],
  defaultOptions: { cacheHit: false, softParse: false, archivelog: true, sharedServer: false },
  initWorld: (_scenario, options) => ({ block: options.cacheHit ? 'present' : 'absent' }),

  defaultCamera: DEFAULT_CAMERA,
  floorY: LAYER_Y.storage - 1.3,
  layerLabels: [
    { position: [10.5, LAYER_Y.client + 0.6, 1], title: 'Client / Session layer', sub: 'User process · Listener · Server process', color: '#b07cff' },
    { position: [9.5, LAYER_Y.instance + 4.6, -5.5], title: 'Instance layer', sub: 'SGA memory + background processes', color: '#4f9dff' },
    { position: [10.5, LAYER_Y.storage + 0.6, -5], title: 'Storage layer', sub: 'Oracle Database: physical files', color: '#35d07f' },
    { position: [-10.2, LAYER_Y.storage + 0.3, -1.6], title: 'Online redo\nlog groups →', color: '#6ee7b7', kind: 'note' },
  ],
  layerNames: { client: 'Client layer', instance: 'Instance layer', storage: 'Storage layer' },
  legend: [
    { label: 'Memory', color: '#4f9dff' },
    { label: 'Processes', color: '#ff9a3c' },
    { label: 'Files', color: '#35d07f' },
    { label: 'Client', color: '#b07cff' },
  ],
  hud: 'oracle',

  quizzes,
  passScore: PASS_SCORE,
  glossary,
  learningPath,
  comparisons,

  sql: { prompt: 'SQL>', classify: classifySql, examples: PLAYGROUND_EXAMPLES },
  text: {
    landingKicker: 'For new and future Oracle DBAs',
    landingTitle: 'See how the Oracle Database really works',
    landingBody: `Rotate the instance, click any part to learn what it does, and watch ${scenarios.length} animated scenarios: from a SELECT and a COMMIT to checkpoints, log switches and crash recovery. Then test yourself with quizzes.`,
    landingBullets: [
      `${scenarios.length} step-by-step scenarios`,
      'SQL playground',
      `${scenarios.length * 5} quiz questions`,
      `${glossary.length}-term glossary`,
    ],
    sceneAria: 'Interactive 3D model of the Oracle Database architecture',
    diagramAria: 'Oracle architecture diagram. Each part is a button: press Enter to read about it.',
    scenarioHint: 'use the switches under the 3D view to try the soft parse and cache hit branches.',
    inspectHint:
      'Click any component in the 3D view (or its label) to see what it does, what it contains, related init parameters and a common interview question.',
    parametersTitle: 'Related init parameters',
    glossarySearchPlaceholder: 'Search terms, e.g. redo, SCN, listener…',
    glossaryIntro: '{count} Oracle terms explained in plain language. Search, filter by category, and jump to the part in 3D.',
    learningPathIntro:
      'Follow the scenarios in order, from how a connection is made to how Oracle survives a crash. A scenario is mastered when you have played it to the end and scored at least 4 out of 5 in its quiz. Your progress is saved in this browser.',
    compareIntro:
      'Side-by-side explanations of concepts that new DBAs often mix up. Each side has a button that plays it in the 3D explorer with the right switch already set.',
    playgroundIntro: 'Type a statement and watch Oracle run it.',
    playgroundPlaceholder: 'UPDATE emp SET sal = 6000 WHERE empno = 7839;',
    playgroundResultNote: 'The animation uses the EMP example data; your statement follows the same path.',
  },
}
