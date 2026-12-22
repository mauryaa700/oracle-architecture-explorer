import type { Comparison } from '../../types'

/** Side-by-side comparisons of commonly confused Oracle concepts. */
export const comparisons: Comparison[] = [
  {
    id: 'parse',
    title: 'Soft parse vs hard parse',
    left: {
      title: 'Soft parse',
      color: '#35d07f',
      summary: 'A shareable cursor for the exact same SQL text is found in the library cache and its plan is reused.',
      watch: { scenarioId: 'select-query', options: { softParse: true }, label: 'Watch a soft parse' },
    },
    right: {
      title: 'Hard parse',
      color: '#ff9a3c',
      summary: 'No shareable cursor exists, so the optimizer builds a new execution plan and stores it in the library cache.',
      watch: { scenarioId: 'select-query', options: { softParse: false }, label: 'Watch a hard parse' },
    },
    rows: [
      { aspect: 'Library cache lookup', left: 'SQL_ID found, cursor shareable', right: 'Not found (or not shareable)' },
      { aspect: 'Optimizer runs?', left: 'No, plan reused', right: 'Yes, compares access paths with statistics' },
      { aspect: 'Cost', left: 'Cheap: little CPU, few latches', right: 'Expensive: CPU, shared pool latches and mutexes, new memory' },
      { aspect: 'Typical cause', left: 'Same SQL with bind variables (WHERE empno = :id)', right: 'Literals in SQL (WHERE empno = 7839), first execution, invalidated cursor' },
      { aspect: 'At scale', left: 'Scales to thousands of executions per second', right: 'Shared pool contention, ORA-04031, high CPU' },
      { aspect: 'How to see it', left: 'parse count (total) rises in V$SYSSTAT', right: 'parse count (hard) rises; "hard parses" in AWR Load Profile' },
      { aspect: 'How to get more of it', left: 'Bind variables, SESSION_CACHED_CURSORS', right: 'Avoid: use binds, or CURSOR_SHARING=FORCE as a stop-gap' },
    ],
    takeaway: 'Bind variables turn thousands of hard parses into soft parses. It is one of the most effective changes an application can make.',
  },
  {
    id: 'server',
    title: 'Dedicated server vs Shared Server',
    left: {
      title: 'Dedicated server',
      color: '#ff9a3c',
      summary: 'Every client connection gets its own server process, started by the listener.',
      watch: { scenarioId: 'connect', options: { sharedServer: false }, label: 'Watch a dedicated connection' },
    },
    right: {
      title: 'Shared Server',
      color: '#ffc07a',
      summary: 'Dispatchers accept many connections; a small pool of shared server processes runs their requests.',
      watch: { scenarioId: 'connect', options: { sharedServer: true }, label: 'Watch a Shared Server connection' },
    },
    rows: [
      { aspect: 'Processes', left: 'One server process per connection', right: 'A few dispatchers + a pool of shared servers (S000...)' },
      { aspect: 'Listener hands the connection to', left: 'A newly spawned server process', right: 'The least-loaded dispatcher (D000...)' },
      { aspect: 'Session memory (UGA)', left: 'In the private PGA', right: 'In the SGA (Large Pool)' },
      { aspect: 'Request path', left: 'Client ↔ server process directly', right: 'Client ↔ dispatcher ↔ request/response queues ↔ shared server' },
      { aspect: 'Scalability', left: 'Limited by PROCESSES and RAM per process', right: 'Many more connections per server' },
      { aspect: 'Best for', left: 'Batch jobs, long queries, DBA work (SYSDBA, RMAN)', right: 'Many mostly-idle OLTP connections with short calls' },
      { aspect: 'Key parameters', left: 'PROCESSES, PGA_AGGREGATE_TARGET', right: 'DISPATCHERS, SHARED_SERVERS, LARGE_POOL_SIZE' },
      { aspect: 'Seen in V$SESSION.SERVER', left: 'DEDICATED', right: 'SHARED (or NONE when idle)' },
    ],
    takeaway: 'Dedicated server is the default and the right choice for most systems; today application connection pools usually solve the "too many connections" problem better than Shared Server.',
  },
]
