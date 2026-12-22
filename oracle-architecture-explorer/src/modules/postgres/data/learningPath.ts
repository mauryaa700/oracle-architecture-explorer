import type { LearningLevel } from '../../types'

/** The nine-level path. Levels without walkthroughs yet say which release brings them. */
export const learningPath: LearningLevel[] = [
  {
    id: 'foundation',
    title: 'Foundation',
    description: 'How a PostgreSQL server is built and how a session starts: postmaster, backends, shared memory and PGDATA.',
    scenarioIds: ['pg-connect'],
  },
  {
    id: 'core',
    title: 'Core walkthroughs',
    description: 'What really happens for SELECT, INSERT, UPDATE, DELETE and COMMIT, page by page.',
    scenarioIds: ['pg-select'],
    comingSoon: 'Next: instance startup and shutdown, INSERT, UPDATE (and HOT), DELETE and COMMIT.',
  },
  { id: 'mvcc', title: 'MVCC & Vacuum', description: 'Row versions, snapshots, isolation levels, bloat, VACUUM and freezing.', scenarioIds: [], comingSoon: 'Coming with the MVCC Lab and the Bloat & Vacuum Lab.' },
  { id: 'locking', title: 'Locking', description: 'Row locks in tuple headers, the eight table lock modes, lock queues and deadlocks.', scenarioIds: [], comingSoon: 'Coming with the Lock Lab.' },
  { id: 'wal', title: 'WAL & Recovery', description: 'LSNs, checkpoints, full-page writes and crash recovery without an undo phase.', scenarioIds: [], comingSoon: 'Coming with the CHECKPOINT and crash recovery walkthroughs and the WAL Lab.' },
  { id: 'replication', title: 'Replication & HA', description: 'Streaming replication, replication slots, hot standby and logical replication.', scenarioIds: [], comingSoon: 'Coming with the streaming replication walkthrough.' },
  { id: 'backup', title: 'Backup', description: 'Base backups, WAL archiving and point-in-time recovery.', scenarioIds: [], comingSoon: 'Planned for a later release.' },
  { id: 'planner', title: 'Planner', description: 'Statistics, costs, EXPLAIN (ANALYZE, BUFFERS) and why plans go wrong.', scenarioIds: [], comingSoon: 'Planned for a later release.' },
  { id: 'troubleshooting', title: 'Troubleshooting', description: 'Nine scored cases with a simulated psql console: bloat, wraparound, lock pile-ups, full disks and more.', scenarioIds: [], comingSoon: 'Coming with the Troubleshooting tab.' },
]

/** A walkthrough counts as mastered when it was played to the end and its quiz scored 4/5 or better. */
export const PASS_SCORE = 4
