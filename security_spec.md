# AWD Arjawinangun Delivery — Firestore Security Spec

## Invariants
1. **Default Deny**: All unmatched paths are denied (`allow read, write: if false`).
2. **No Self-Escalation**: Users can never set `role == 'admin'` or modify `/admins/{uid}`.
3. **PII Isolation**: Email, phone, address, and KTP number live only under `/users/{uid}/private/info`, readable/writable strictly by the owning `uid` or verified admin (`agengdiva@gmail.com` with `email_verified == true` or `/admins/{uid}` doc).
4. **Ownership Enforcement**:
   - `orders`: readable only by `customerId`, assigned `courierId`, or admin. Created strictly with `customerId == request.auth.uid`, `status == 'pending'`. Terminal states (`completed`, `cancelled`) cannot be reopened.
   - `feedback`: created strictly with `userId == request.auth.uid`, `status == 'open'`, rating 1..5. Listed strictly by owner (`where('userId', '==', uid)`) or admin.
   - `products` & `localServices`: readable publicly; created by authenticated users with `ownerId == request.auth.uid`; updated/deleted only by `ownerId` or admin.
   - `donations`: publicly readable only when `status == 'approved'` (pending/rejected visible only to organizer or admin). Only admin can approve/reject.
   - `emergencies`: created by authenticated user (`userId == request.auth.uid`, `status == 'searching'`); updated only by owner or admin.
5. **Delete Account**: Users may delete their own `/users/{uid}` and `/users/{uid}/private/info` documents.
6. **Input Bounds**: All string lengths, numeric ranges (`total >= 0`, `rating 1..5`, `progressPercent 0..100`), and `isValidId` regexes enforced.
