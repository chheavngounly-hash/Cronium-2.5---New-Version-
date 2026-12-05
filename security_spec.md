# Cronium Cross-Device Profile Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` contains `workEmail` and private account preferences. Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, `update`, or `delete` their document. Blanket reads and collection-level `list` queries on `/users` are strictly forbidden (`allow list: if false`).
2. **Master Gate on Devices Subcollection**: A device record under `/users/{userId}/devices/{deviceId}` can only be created or updated if the parent `/users/{userId}` document exists and belongs to the verified caller.
3. **Identity & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` are immutable after creation. `createdAt` (on create) and `updatedAt` / `lastSeenAt` (on create and update) MUST equal `request.time`.
4. **Strict Schema & Volumetric Bounds**: All fields are validated against explicit allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), every string has a `.size()` bound, every array has a `.size()` cap and first-element type guard, and path IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading or writing `/users/uid_1` with `auth = null`.
2. **Unverified Email Write**: Creating `/users/uid_1` when `auth.token.email_verified == false`.
3. **Cross-User PII Read**: Authenticated user `uid_2` calling `get(/users/uid_1)`.
4. **Collection Scraping**: Authenticated user `uid_1` calling `list(/users)`.
5. **Identity Spoofing on Create**: User `uid_1` creating `/users/uid_1` with `uid: "uid_2"`.
6. **Shadow Field Injection**: User `uid_1` creating or updating `/users/uid_1` with extra ghost field `isAdmin: true`.
7. **Immutable Field Tampering**: User `uid_1` updating `/users/uid_1` and modifying `uid` or `createdAt`.
8. **Client-Spoofed Timestamp**: User `uid_1` writing `updatedAt` with a client timestamp instead of `request.time`.
9. **Enum / Value Poisoning**: User `uid_1` updating `avatarFrame` to `"super_admin"` or `userName` to a 500-character string or boolean.
10. **Denial-of-Wallet Array Overflow**: User `uid_1` writing `socialLinks` with 16+ elements or `achievements` with 26+ elements, or non-map element `[123]`.
11. **Path ID Poisoning**: Creating `/users/uid_1/devices/bad..id$with/chars` or an ID > 128 characters.
12. **Orphaned Device Subcollection Write**: Creating `/users/uid_1/devices/dev_1` before parent `/users/uid_1` exists, or with `ownerId != uid_1`.
