/**
 * Security rules verification harness for KOMA Firestore rules.
 * Tests the Dirty Dozen attack payloads against rules invariants.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Create',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'Test' },
  },
  {
    id: 2,
    name: 'Unverified Email Create',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity Spoofing on authorId',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { authorId: 'victim_uid' },
  },
  {
    id: 4,
    name: 'Shadow Field Injection',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { isFeatured: true },
  },
  {
    id: 5,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 6,
    name: 'Path ID Poisoning',
    operation: 'create',
    path: '/games/bad$id',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Non-HTML File Extension',
    operation: 'create',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { fileName: 'script.js' },
  },
  {
    id: 8,
    name: 'Oversized Chunk Payload',
    operation: 'create',
    path: '/games/game_1/chunks/chunk_0',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned Chunk Write',
    operation: 'create',
    path: '/games/missing_game/chunks/chunk_0',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cross-Owner Chunk Write',
    operation: 'create',
    path: '/games/owner_a_game/chunks/chunk_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    path: '/games/game_1',
    expected: 'PERMISSION_DENIED',
    payload: { byteSize: 9999999 },
  },
  {
    id: 12,
    name: 'Private Game List Scraping',
    operation: 'list',
    path: '/games',
    expected: 'PERMISSION_DENIED',
  },
];
