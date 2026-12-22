import type { FieldHelp, HeapPage } from '../../types'

/**
 * One example 8 KB heap page: orders, block 7 (file base/16384/16385).
 * Offsets are realistic: 24-byte header, 4-byte line pointers, tuples of
 * 61 bytes stored MAXALIGNed (64 bytes) from the end of the page.
 * Row 43 was updated by transaction 752 with a HOT update: the old version (lp 4)
 * points to the new one (lp 5) on the same page.
 */
export const ordersPage7: HeapPage = {
  fileId: 'relHeap',
  relation: 'orders',
  path: 'base/16384/16385',
  block: 7,
  columns: ['order_id', 'customer_id', 'status', 'total'],
  header: {
    pd_lsn: '0/1A2B3C48',
    pd_checksum: 41237,
    pd_flags: 0,
    pd_lower: 44,
    pd_upper: 7872,
    pd_special: 8192,
    pd_pagesize_version: 8196,
    pd_prune_xid: 752,
  },
  linePointers: [
    { lp: 1, lp_off: 8128, lp_len: 61, lp_flags: 'LP_NORMAL' },
    { lp: 2, lp_off: 8064, lp_len: 61, lp_flags: 'LP_NORMAL' },
    { lp: 3, lp_off: 8000, lp_len: 61, lp_flags: 'LP_NORMAL' },
    { lp: 4, lp_off: 7936, lp_len: 61, lp_flags: 'LP_NORMAL' },
    { lp: 5, lp_off: 7872, lp_len: 61, lp_flags: 'LP_NORMAL' },
  ],
  tuples: [
    {
      lp: 1,
      t_xmin: 731,
      t_xmax: 0,
      t_cid: 0,
      t_ctid: '(7,1)',
      infomask: ['HEAP_HASVARWIDTH', 'HEAP_XMIN_COMMITTED', 'HEAP_XMAX_INVALID'],
      infomask2: [],
      values: { order_id: '40', customer_id: '1002', status: 'delivered', total: '54.00' },
      note: 'Live. Inserted by 731 (committed), never deleted.',
    },
    {
      lp: 2,
      t_xmin: 731,
      t_xmax: 0,
      t_cid: 1,
      t_ctid: '(7,2)',
      infomask: ['HEAP_HASVARWIDTH', 'HEAP_XMIN_COMMITTED', 'HEAP_XMAX_INVALID'],
      infomask2: [],
      values: { order_id: '41', customer_id: '1019', status: 'delivered', total: '18.50' },
      note: 'Live.',
    },
    {
      lp: 3,
      t_xmin: 744,
      t_xmax: 0,
      t_cid: 0,
      t_ctid: '(7,3)',
      infomask: ['HEAP_HASVARWIDTH', 'HEAP_XMIN_COMMITTED', 'HEAP_XMAX_INVALID'],
      infomask2: [],
      values: { order_id: '42', customer_id: '1007', status: 'shipped', total: '129.90' },
      note: 'The row our SELECT reads. xmin 744 committed before our snapshot; xmax 0: not deleted. Visible.',
    },
    {
      lp: 4,
      t_xmin: 731,
      t_xmax: 752,
      t_cid: 0,
      t_ctid: '(7,5)',
      infomask: ['HEAP_HASVARWIDTH', 'HEAP_XMIN_COMMITTED', 'HEAP_XMAX_COMMITTED'],
      infomask2: ['HEAP_HOT_UPDATED'],
      values: { order_id: '43', customer_id: '1031', status: 'paid', total: '75.25' },
      note: 'Old version of row 43. Updated by 752 (committed), so it is dead to new snapshots. t_ctid points to its newer version at (7,5). VACUUM or page pruning will remove it.',
    },
    {
      lp: 5,
      t_xmin: 752,
      t_xmax: 0,
      t_cid: 0,
      t_ctid: '(7,5)',
      infomask: ['HEAP_HASVARWIDTH', 'HEAP_XMIN_COMMITTED', 'HEAP_XMAX_INVALID', 'HEAP_UPDATED'],
      infomask2: ['HEAP_ONLY_TUPLE'],
      values: { order_id: '43', customer_id: '1031', status: 'shipped', total: '75.25' },
      note: 'New version of row 43, written by a HOT update: no new index entry was needed, because order_id did not change and there was room on the page.',
    },
  ],
}

export const pages8k: Record<string, HeapPage> = { relHeap: ordersPage7 }

/** Bit values from src/include/access/htup_details.h, shown next to each flag. */
export const INFOMASK_BITS: Record<string, string> = {
  HEAP_HASNULL: '0x0001',
  HEAP_HASVARWIDTH: '0x0002',
  HEAP_XMAX_EXCL_LOCK: '0x0040',
  HEAP_XMAX_LOCK_ONLY: '0x0080',
  HEAP_XMIN_COMMITTED: '0x0100',
  HEAP_XMIN_INVALID: '0x0200',
  HEAP_XMAX_COMMITTED: '0x0400',
  HEAP_XMAX_INVALID: '0x0800',
  HEAP_XMAX_IS_MULTI: '0x1000',
  HEAP_UPDATED: '0x2000',
  HEAP_KEYS_UPDATED: '0x2000 (infomask2)',
  HEAP_HOT_UPDATED: '0x4000 (infomask2)',
  HEAP_ONLY_TUPLE: '0x8000 (infomask2)',
}

/** What each infomask flag means, in plain words. */
export const INFOMASK_HELP: Record<string, string> = {
  HEAP_HASNULL: 'The tuple has at least one NULL, so a null bitmap follows the header.',
  HEAP_HASVARWIDTH: 'The tuple has variable-length columns (text, numeric...).',
  HEAP_XMAX_EXCL_LOCK: 'xmax holds an exclusive row lock (SELECT ... FOR UPDATE).',
  HEAP_XMAX_LOCK_ONLY: 'xmax only locks the row; it did not delete or update it.',
  HEAP_XMIN_COMMITTED: 'Hint bit: the inserting transaction is known to have committed. Readers can skip the pg_xact lookup.',
  HEAP_XMIN_INVALID: 'Hint bit: the inserting transaction aborted, so the tuple never existed. Together with XMIN_COMMITTED it means "frozen".',
  HEAP_XMAX_COMMITTED: 'Hint bit: the deleting/updating transaction committed. The tuple is dead for snapshots that started after it.',
  HEAP_XMAX_INVALID: 'Hint bit: xmax is not valid (0, or its transaction aborted). The tuple has not been deleted.',
  HEAP_XMAX_IS_MULTI: 'xmax is a MultiXactId: several transactions lock the row (see pg_multixact).',
  HEAP_UPDATED: 'This tuple is the result of an UPDATE (a newer version of a row).',
  HEAP_KEYS_UPDATED: 'The update changed a key column, or the row was deleted.',
  HEAP_HOT_UPDATED: 'This old version was updated with HOT: the new version is on the same page and has no index entry of its own.',
  HEAP_ONLY_TUPLE: 'A HOT tuple: only reachable through the chain from an older version, not from the index.',
}

export const pageFieldHelp: FieldHelp[] = [
  { name: 'pd_lsn', size: '8 bytes', text: 'LSN of the last WAL record that changed this page. Before the page is written to disk, WAL must be flushed up to here (the write-ahead rule).' },
  { name: 'pd_checksum', size: '2 bytes', text: 'Page checksum, checked on every read when data checksums are on (the initdb default since PG 18).' },
  { name: 'pd_flags', size: '2 bytes', text: 'Flags such as PD_HAS_FREE_LINES, PD_PAGE_FULL and PD_ALL_VISIBLE.' },
  { name: 'pd_lower', size: '2 bytes', text: 'Offset of the end of the line pointer array: where free space starts.' },
  { name: 'pd_upper', size: '2 bytes', text: 'Offset of the start of the newest tuple: where free space ends. Free space = pd_upper − pd_lower.' },
  { name: 'pd_special', size: '2 bytes', text: 'Start of the special space. Heap pages have none (8192); index pages keep their own data there.' },
  { name: 'pd_pagesize_version', size: '2 bytes', text: 'Page size (8192) and layout version (4) combined: 8192 + 4 = 8196.' },
  { name: 'pd_prune_xid', size: '4 bytes', text: 'Oldest XID that might have left prunable tuples here. When it is old enough, the next reader prunes the page (removes dead HOT versions) on the fly.' },
]

export const tupleFieldHelp: FieldHelp[] = [
  { name: 't_xmin', size: '4 bytes', text: 'XID of the transaction that inserted this version.' },
  { name: 't_xmax', size: '4 bytes', text: 'XID of the transaction that deleted or updated it (or locked it). 0 if none.' },
  { name: 't_cid', size: '4 bytes', text: 'Command number inside the inserting/deleting transaction, so a statement does not see its own changes too early.' },
  { name: 't_ctid', size: '6 bytes', text: 'Address (page, line pointer) of this version or of its newer version. Following t_ctid walks an update chain.' },
  { name: 't_infomask2', size: '2 bytes', text: 'Number of columns plus HOT and key-update flags.' },
  { name: 't_infomask', size: '2 bytes', text: 'Flags: hint bits for xmin/xmax status, lock bits, has-nulls, has-varwidth.' },
  { name: 't_hoff', size: '1 byte', text: 'Offset to the user data (header size, including the null bitmap and padding). 24 here.' },
]

/** Short descriptions of the relation forks, shown in the page panel. */
export const forkHelp: { id: string; name: string; text: string }[] = [
  { id: 'main', name: 'main (16385)', text: 'The table data itself: the pages you are looking at.' },
  { id: 'fsm', name: 'fsm (16385_fsm)', text: 'Free space map: about how much room each page has, so INSERT can find a page quickly.' },
  { id: 'vm', name: 'vm (16385_vm)', text: 'Visibility map: 2 bits per page (all-visible, all-frozen). Lets VACUUM skip pages and index-only scans skip the heap.' },
  { id: 'toast', name: 'TOAST (16388)', text: 'A separate table for long values, stored compressed and in chunks of about 2 KB.' },
]
