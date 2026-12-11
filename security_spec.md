# Security Specification: KOMA HTML Game Arcade

## 1. Data Invariants
1. Every `Game` document at `/games/{gameId}` must have a valid alphanumeric/underscore/hyphen ID (`<= 128` chars), verified `authorId == request.auth.uid`, valid `.html` / `.htm` filename, bounded `byteSize` (`1..7500000`), bounded `chunkCount` (`1..10`), and server-enforced `createdAt == request.time` / `updatedAt == request.time`.
2. Every `GameChunk` document at `/games/{gameId}/chunks/{chunkId}` cannot exist without an existing parent `/games/{gameId}` owned by `request.auth.uid`, and its `content` string cannot exceed `750000` characters.
3. Public reads (`get` and `list`) are explicitly restricted via `resource.data.isPublic == true` or `resource.data.authorId == request.auth.uid` on `/games/{gameId}`, and Master Gate `get()` against the parent game on `/games/{gameId}/chunks/{chunkId}`.
4. Unverified email users (`email_verified != true`) and unauthenticated callers are strictly blocked from all writes.
5. `authorId`, `createdAt`, `fileName`, `byteSize`, and `chunkCount` are immutable after creation; updates to `/games/{gameId}` can only touch `['title', 'description', 'category', 'accentColor', 'isPublic', 'updatedAt']`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/games/g1` with `auth == null`.
2. **Unverified Email Create**: Creating `/games/g1` with `email_verified: false`.
3. **Identity Spoofing**: Creating `/games/g1` where `authorId` is `"other-uid"` instead of `request.auth.uid`.
4. **Shadow Field Injection**: Creating `/games/g1` with an extra `"isFeatured": true` key.
5. **Timestamp Forgery**: Creating `/games/g1` with a client-backdated `createdAt`.
6. **Malicious ID Poisoning**: Creating `/games/invalid$id!` or a 200-char gameId.
7. **Invalid File Extension**: Creating `/games/g1` with `fileName: "payload.exe"`.
8. **Oversized Chunk Denial-of-Wallet**: Creating `/games/g1/chunks/c0` with `content` > 750,000 chars.
9. **Orphaned Chunk Write**: Creating `/games/nonexistent/chunks/c0` where parent game does not exist.
10. **Cross-Owner Chunk Hijack**: User B writing `/games/userA_game/chunks/c9`.
11. **Immutable Field Tampering**: Owner updating `authorId` or `createdAt` or `byteSize` on `/games/g1`.
12. **Private Game Scraping**: User B querying `games` without filtering for `isPublic == true` when private games exist (`isPublic == false` owned by User A).
