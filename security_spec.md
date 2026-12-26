# Math Compass Firestore Security Specification

## 1. Data Invariants
1. Every document under `/users/{userId}` and `/users/{userId}/progress/{docId}` belongs strictly to the authenticated, email-verified user whose `request.auth.uid == userId`.
2. Only the verified site creator (`request.auth.token.email == 'patrick.scallon7@gmail.com' && request.auth.token.email_verified == true`) may read or list `/users` to view learner counts, grades, and ages. No other user can read or list another user's profile.
3. A `/users/{userId}/progress/{docId}` document can only exist if `docId == 'state'` and the parent `/users/{userId}` document exists (Master Gate).
4. `gradeLevel` is bounded to `<= 40` chars, `age` (if present and non-null) is an integer `5..120`, and `mistakes` is a list of `<= 30` maps.
5. All `uid` / `ownerId` and `createdAt` fields are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
6. `/site/creatorProfile` contains zero PII (social media URLs only), allows single-doc `get` (`allow list: if false;`), and allows `create`, `update`, and `delete` strictly for `isAdmin()` with URL scheme (`^$|^https?://.*`) and length (`<= 200`) validation.

## 2. The Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read, list, or write to `/users/u1` or `/users/u1/progress/state`.
2. Regular verified user `u2` attempting `get`, `list`, or `update` on `/users` or `/users/u1`.
3. Spoofed admin token with `email == 'patrick.scallon7@gmail.com'` and `email_verified == false` attempting to list `/users` or write `/site/creatorProfile`.
4. Shadow/ghost field injection (`{ ..., isAdmin: true, role: 'admin' }`) in `UserProfile`, `LearnerProgress`, or `CreatorProfile`.
5. Identity spoofing (`{ uid: "u2", ... }`) when writing `/users/u1`.
6. Owner override (`{ ownerId: "u2", ... }`) when creating `/users/u1/progress/state`.
7. Out-of-bounds `age` (`age: 2` or `age: 999` or `age: "twelve"`).
8. Oversized `gradeLevel` (>40 chars), `displayName` (>100 chars), or social link URL (>200 chars) poisoning.
9. Oversized `mistakes` array (>30 entries) or invalid non-map elements (`mistakes: ["bad"]`).
10. Arbitrary doc IDs (`/users/u1/progress/arbitraryDoc` or `/site/arbitraryDoc`) or `list` query on `/site`.
11. Forged client timestamp (`createdAt: "2020-01-01"` or stale `updatedAt != request.time`) or non-admin write/unsafe URL scheme (`javascript:alert(1)`) on `/site/creatorProfile`.
12. Mutating immutable `uid`, `ownerId`, or `createdAt` during an `update`.
