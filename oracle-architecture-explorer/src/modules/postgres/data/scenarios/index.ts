import type { Scenario, ScenarioStep, SimulationOptions } from '../../../../types'
import { connectScenario } from './01-connect'
import { selectScenario } from './03-select'

/**
 * PostgreSQL walkthroughs, in learning-path order. Phase 1 ships 1 (connection)
 * and 3 (SELECT); the others arrive in later phases.
 */
export const scenarios: Scenario[] = [connectScenario, selectScenario]

export const scenarioById: Record<string, Scenario> = Object.fromEntries(scenarios.map((s) => [s.id, s]))

/**
 * Step conditions are option keys: 'bufferHit', '!bufferHit', or several
 * joined with '&' ('!bufferHit&osCacheHit'). All parts must hold.
 */
function conditionParts(condition: string): { key: string; want: boolean }[] {
  return condition
    .split('&')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (p.startsWith('!') ? { key: p.slice(1), want: false } : { key: p, want: true }))
}

export function resolveSteps(scenario: Scenario, options: SimulationOptions): ScenarioStep[] {
  return scenario.steps.filter((step) => !step.condition || conditionParts(step.condition).every(({ key, want }) => !!options[key] === want))
}

export function optionsUsedBy(scenario: Scenario): string[] {
  const used = new Set<string>()
  for (const step of scenario.steps) if (step.condition) conditionParts(step.condition).forEach(({ key }) => used.add(key))
  return [...used]
}
