# Security Specification — MKN TRADERS Booking & Admin Panel

## 1. Data Invariants
1. All booking documents reside at `/bookings/{bookingId}` where `{bookingId}` matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
2. A booking contains PII (`customerName`, `phoneNumber`, `deliveryLocation`). Read (`get`, `list`), update, and delete access are strictly restricted to verified MKN TRADERS administrators (`isAdmin()`).
3. Public booking creation (`allow create`) requires exact schema conformance (`hasAll` + `hasOnly` with no shadow keys), bounded string sizes, `status == 'pending'`, empty `adminNotes == ''` and `assignedVehicle == ''`, and server-enforced timestamps (`createdAt == request.time` and `updatedAt == request.time`).
4. Updates to existing bookings require `isAdmin()`, `isValidBooking(incoming())`, immutable `createdAt` and `bookingCode`, and `updatedAt == request.time`.
5. `/admins/{adminId}` documents can only be read by the matching verified user or an existing admin; client writes to `/admins` are locked down to bootstrapped admins only.

## 2. Adversarial "Dirty Dozen" Test Payloads
1. Unauthenticated `list` on `/bookings` -> PERMISSION_DENIED (PII protection).
2. Signed-in non-admin user `get` on `/bookings/{id}` -> PERMISSION_DENIED.
3. Unverified-email admin spoof (`email: mnkomal4@gmail.com`, `email_verified: false`) `list` on `/bookings` -> PERMISSION_DENIED.
4. Shadow field injection on create (`extraField: true` or `isAdmin: true`) -> PERMISSION_DENIED (`hasOnly` check).
5. Pre-approved status spoofing on create (`status: 'confirmed'`) -> PERMISSION_DENIED (`status == 'pending'` required on public create).
6. Pre-populated `adminNotes` or `assignedVehicle` on public create -> PERMISSION_DENIED.
7. Oversized `deliveryLocation` (>200 chars) or `requirements` (>600 chars) -> PERMISSION_DENIED (Denial of Wallet protection).
8. Malformed document ID (`bookingId` with spaces or >128 chars) -> PERMISSION_DENIED (`isValidId`).
9. Client-forged `createdAt` or `updatedAt` timestamp (`!= request.time`) -> PERMISSION_DENIED.
10. Non-admin `update` or `delete` on `/bookings/{id}` -> PERMISSION_DENIED.
11. Admin `update` mutating immutable `createdAt` or `bookingCode` -> PERMISSION_DENIED.
12. Non-admin `create` on `/admins/{uid}` (privilege escalation) -> PERMISSION_DENIED.
