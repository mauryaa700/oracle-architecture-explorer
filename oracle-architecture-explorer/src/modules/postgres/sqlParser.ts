import type { ParseResult } from '../types'

/**
 * Playground classifier for the PostgreSQL module. Like the Oracle one, it
 * does not really parse SQL: it finds the statement type and maps it to a
 * walkthrough, or explains what is not animated yet.
 */
export const PLAYGROUND_EXAMPLES = [
  'SELECT order_id, status, total FROM orders WHERE order_id = 42;',
  'psql "host=db01 dbname=appdb user=app"',
  "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE order_id = 42;",
]

const LATER: Record<string, string> = {
  INSERT: 'INSERT (with the free space map and its WAL record) is the next walkthrough to be added.',
  UPDATE: 'UPDATE (a new tuple version, and the HOT variant) is coming in the next release.',
  DELETE: 'DELETE (the tuple is only marked dead, not removed) is coming in the next release.',
  COMMIT: 'COMMIT (WAL flush and the pg_xact status) is coming in the next release.',
  END: 'COMMIT (WAL flush and the pg_xact status) is coming in the next release.',
  ROLLBACK: 'ROLLBACK is cheap in PostgreSQL: the transaction is marked aborted in pg_xact and its tuples simply stay invisible. A walkthrough is planned.',
  BEGIN: 'Transactions and isolation levels will be animated in the MVCC Lab.',
  VACUUM: 'VACUUM gets its own walkthrough and the Bloat & Vacuum Lab in a later release.',
  CHECKPOINT: 'CHECKPOINT (with full-page writes) is coming in a later release.',
  REPACK: 'REPACK (new in PG 19) will be part of the Bloat & Vacuum Lab.',
  ANALYZE: 'ANALYZE refreshes planner statistics. It will be covered in the Planner level.',
}

function normalise(input: string): string {
  return input
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:[^']|'')*'/g, "'x'")
    .replace(/"(?:[^"]|"")*"/g, '"x"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;\s*$/, '')
    .trim()
}

export function classifySql(input: string): ParseResult {
  const raw = input.trim()
  const sql = normalise(input)
  if (!sql) return { kind: 'empty' }
  if (/;\s*\S/.test(sql)) return { kind: 'unsupported', message: 'Please type one statement at a time. The playground animates a single statement.' }
  const upper = sql.toUpperCase()
  const first = upper.split(/[\s(]/)[0]

  if (first === 'PSQL' || first === '\\C' || first === '\\CONNECT') {
    return { kind: 'ok', scenarioId: 'pg-connect', statementType: 'CONNECT', sql: raw }
  }
  if (first === 'SELECT' || first === 'WITH' || first === 'TABLE') {
    if (first === 'SELECT' && !/\bFROM\b/.test(upper)) {
      return {
        kind: 'ok',
        scenarioId: 'pg-select',
        statementType: 'SELECT',
        sql: raw,
        tip: 'PostgreSQL does not need FROM (there is no DUAL), and a SELECT without a table reads no pages. The animation shows a query that reads the orders table.',
      }
    }
    if (/\bFOR (UPDATE|SHARE|NO KEY UPDATE|KEY SHARE)\b/.test(upper)) {
      return { kind: 'ok', scenarioId: 'pg-select', statementType: 'SELECT ... FOR UPDATE', sql: raw, tip: 'FOR UPDATE also locks the rows by writing your XID into their xmax. Row locking is covered in the Lock Lab.' }
    }
    return { kind: 'ok', scenarioId: 'pg-select', statementType: 'SELECT', sql: raw }
  }
  if (first === 'EXPLAIN') {
    return {
      kind: 'ok',
      scenarioId: 'pg-select',
      statementType: 'EXPLAIN',
      sql: raw,
      tip: /ANALYZE/.test(upper) ? 'EXPLAIN ANALYZE really runs the query. On an INSERT, UPDATE or DELETE, wrap it in BEGIN ... ROLLBACK.' : 'Plain EXPLAIN stops after planning. The animation also shows execution.',
    }
  }
  if (LATER[first]) return { kind: 'unsupported', statementType: first, message: LATER[first] }
  if (['CREATE', 'ALTER', 'DROP', 'TRUNCATE', 'GRANT', 'REVOKE', 'COMMENT'].includes(first)) {
    return {
      kind: 'unsupported',
      statementType: first,
      message: `${first} is DDL. In PostgreSQL, DDL is transactional: it can be rolled back, and there is no implicit COMMIT. It is not animated yet; try a SELECT or psql.`,
    }
  }
  return { kind: 'unsupported', message: `"${first}" is not something the playground understands yet. Try SELECT, EXPLAIN, or a psql connection command.` }
}
