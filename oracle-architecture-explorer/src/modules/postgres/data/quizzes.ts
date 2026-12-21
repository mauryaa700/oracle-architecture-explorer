import type { QuizQuestion } from '../../types'

/**
 * Five questions per walkthrough. `hint` is the component that glows in 3D
 * when the learner picks a wrong answer.
 */
export const quizzes: Record<string, QuizQuestion[]> = {
  'pg-connect': [
    {
      id: 'pgc-q1',
      question: 'Which process accepts a new client connection on port 5432?',
      options: ['The checkpointer', 'The postmaster', 'An existing backend', 'The WAL sender'],
      answer: 1,
      explanation: 'The postmaster is the only process listening on listen_addresses:port. It accepts the connection and forks a backend for it.',
      hint: 'postmaster',
    },
    {
      id: 'pgc-q2',
      question: 'Which process checks pg_hba.conf and authenticates the user?',
      options: ['The postmaster, before forking', 'The new backend, after the fork', 'The autovacuum launcher', 'The client library'],
      answer: 1,
      explanation:
        'The postmaster forks first. The new backend inherits the parsed pg_hba rules, finds the first matching line and runs the authentication exchange. This keeps slow or hostile clients away from the postmaster.',
      hint: 'hbaRules',
    },
    {
      id: 'pgc-q3',
      question: 'You added a line to pg_hba.conf but new connections still get "no pg_hba.conf entry". What is the most likely reason?',
      options: ['The server needs a full restart', 'The configuration was not reloaded', 'max_connections is too low', 'The WAL buffers are full'],
      answer: 1,
      explanation: 'pg_hba.conf is read at start and on reload. Run SELECT pg_reload_conf() (or pg_ctl reload), and check pg_hba_file_rules for errors.',
      hint: 'hbaFile',
    },
    {
      id: 'pgc-q4',
      question: 'What does "FATAL: sorry, too many clients already" mean?',
      options: [
        'The password was wrong',
        'Every connection slot (max_connections) is in use',
        'The client IP is not allowed in pg_hba.conf',
        'The shared_buffers pool is full',
      ],
      answer: 1,
      explanation: 'Each backend needs a process slot. When max_connections slots are taken (minus the reserved ones), new connections are refused. A pooler such as PgBouncer is the usual fix.',
      hint: 'backend',
    },
    {
      id: 'pgc-q5',
      question: 'After the connection is set up, how do the client\'s queries reach the backend?',
      options: ['Through the postmaster, which forwards them', 'Directly over the socket the backend inherited', 'Through the WAL sender', 'Through shared memory'],
      answer: 1,
      explanation: 'The forked backend inherited the client socket. From then on, client and backend talk directly; the postmaster is not in the path.',
      hint: 'psql',
    },
  ],
  'pg-select': [
    {
      id: 'pgs-q1',
      question: 'In which stage does "ERROR: relation "ordrs" does not exist" happen?',
      options: ['Parse (raw grammar)', 'Parse analysis', 'Planning', 'Execution'],
      answer: 1,
      explanation: 'The raw parser only checks grammar. Parse analysis looks names up in the catalogs and fails when a table does not exist.',
      hint: 'backend',
    },
    {
      id: 'pgs-q2',
      question: 'A SELECT runs while another session tries ALTER TABLE orders ADD COLUMN. What happens to the ALTER?',
      options: [
        'It runs at once; readers take no locks',
        'It waits, because the SELECT holds an ACCESS SHARE lock that conflicts with ACCESS EXCLUSIVE',
        'It cancels the SELECT',
        'It creates a new table version for the SELECT',
      ],
      answer: 1,
      explanation:
        'Every SELECT takes ACCESS SHARE on the tables it reads, held until the end of its transaction. Most ALTER TABLE forms need ACCESS EXCLUSIVE and wait, and new queries then queue behind the ALTER.',
      hint: 'lockTable',
    },
    {
      id: 'pgs-q3',
      question: 'EXPLAIN (ANALYZE, BUFFERS) shows "shared read=1" with a read time of 0.01 ms. Where did the page most likely come from?',
      options: ['From the disk', 'From the OS page cache', 'From the WAL buffers', 'From the TOAST table'],
      answer: 1,
      explanation:
        'A PostgreSQL "read" only means "not found in shared_buffers". A read that takes about 10 microseconds was served from the OS page cache; a real disk read takes much longer.',
      hint: 'osCache',
    },
    {
      id: 'pgs-q4',
      question: 'How does PostgreSQL decide whether a row version is visible to your query?',
      options: [
        'It rebuilds the block from undo',
        'It checks the tuple\'s xmin and xmax against the query\'s snapshot (and pg_xact)',
        'It asks the lock table',
        'Only the newest version is ever stored',
      ],
      answer: 1,
      explanation: 'Each tuple stores who created it (xmin) and who deleted or updated it (xmax). The reader compares them with its snapshot and, if needed, looks up the commit status in pg_xact.',
      hint: 'xactBuffers',
    },
    {
      id: 'pgs-q5',
      question: 'Why can the same 8 KB page use RAM twice?',
      options: [
        'Because of full-page writes',
        'Because PostgreSQL reads through the OS, so the page can be in the OS page cache and in shared_buffers',
        'Because TOAST duplicates every page',
        'Because each backend keeps a private copy of every page',
      ],
      answer: 1,
      explanation: 'This is double buffering. It is the main reason shared_buffers is usually about 25% of RAM, leaving the rest to the OS cache.',
      hint: 'sharedBuffers',
    },
  ],
}
