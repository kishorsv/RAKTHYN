# Security Specification & Test-Driven Defense for RaktKhoj

## 1. Data Invariants

1. **User Identity Boundary**: A user profile `/users/{userId}` can only be created or modified by the authenticated owner (`request.auth.uid == userId`) or an admin. A non-admin user can NEVER modify their own `role` field to escalate privileges to `admin`.
2. **Donor PII Protection**: Donor profiles `/donors/{donorId}` contain sensitive contact data. Contact details (`phone`) and private edits are strictly guarded. A user can only create or update their own donor profile (`request.auth.uid == incoming().userId && incoming().userId == donorId`).
3. **Admin Verification Barrier**: The `isVerified` flag on a donor profile can only be modified by an authorized platform administrator (`isAdmin()`).
4. **Emergency Request State Transitions**: An emergency request `/emergency_requests/{requestId}` can only be updated by the original requester or an admin. Terminal states (`fulfilled`, `cancelled`) cannot be modified except by admins.
5. **Contact Request Consent Integrity**: A contact request `/contact_requests/{requestId}` can only be updated by the assigned donor (`request.auth.uid == existing().donorUserId`) to change status from `pending` to `accepted`/`declined`, or by an admin.
6. **Notification Privacy**: Notifications `/notifications/{notificationId}` can strictly be read or marked read only by the recipient user (`request.auth.uid == resource.data.userId`).
7. **Audit Log Immutability**: Audit logs `/audit_logs/{logId}` are strictly append-only by authenticated users and can NEVER be edited or deleted by anyone.
8. **Admin Bootstrap Integrity**: Master admin documents `/admins/{adminId}` can only be read by authenticated users and created/modified solely by existing platform administrators or the bootstrapped administrator (`kishukishorsv123@gmail.com`).

---

## 2. The "Dirty Dozen" Attack Payloads

1. **Privilege Escalation via Role Injection (users)**:
   - Target: `/users/attackerUid`
   - Payload: `{"uid": "attackerUid", "email": "attacker@example.com", "role": "admin"}`
   - Expected Result: `PERMISSION_DENIED` unless verified against admin collection.

2. **Ghost Field Injection (Shadow Update on donors)**:
   - Target: `/donors/attackerUid`
   - Payload: `{"fullName": "Hacker", "bloodGroup": "O+", "isVerified": true, "superUser": true}`
   - Expected Result: `PERMISSION_DENIED` (hasOnly violation / schema rejection).

3. **Self-Verification Attack (donors)**:
   - Target: `/donors/attackerUid`
   - Payload: `{"isVerified": true}` by non-admin donor.
   - Expected Result: `PERMISSION_DENIED` (only admins can modify isVerified).

4. **Identity Spoofing in Donor Registration**:
   - Target: `/donors/victimUid`
   - Payload: `{"userId": "victimUid", "fullName": "Victim", ...}` submitted with `auth.uid = attackerUid`.
   - Expected Result: `PERMISSION_DENIED` (userId mismatch with `request.auth.uid`).

5. **Terminal State Tampering on Emergency Request**:
   - Target: `/emergency_requests/req123` (already in `fulfilled` state).
   - Payload: `{"status": "active"}` submitted by standard user.
   - Expected Result: `PERMISSION_DENIED` (terminal state lock).

6. **Cross-User Contact Request Forgery**:
   - Target: `/contact_requests/req456`
   - Payload: `{"status": "accepted"}` submitted with `auth.uid` not matching `donorUserId`.
   - Expected Result: `PERMISSION_DENIED` (only target donor can respond).

7. **Notification Snooping (PII Breach)**:
   - Target: `/notifications/notif789` (belonging to `userA`).
   - Operation: `get` request submitted with `auth.uid = userB`.
   - Expected Result: `PERMISSION_DENIED` (read access restricted to recipient).

8. **Resource Exhaustion via Megabyte Payload (Denial of Wallet)**:
   - Target: `/emergency_requests/req999`
   - Payload: `{"reason": "<1MB string>", ...}`
   - Expected Result: `PERMISSION_DENIED` (size constraints exceeded).

9. **ID Path Poisoning**:
   - Target: `/emergency_requests/../../malicious_path` or oversized junk ID.
   - Expected Result: `PERMISSION_DENIED` (regex guard `^[a-zA-Z0-9_\-]+$` and length checks).

10. **Audit Log Tampering (Deletion / Modification)**:
    - Target: `/audit_logs/log123`
    - Operation: `delete` or `update`.
    - Expected Result: `PERMISSION_DENIED` (immutable append-only).

11. **Email Spoofing Admin Attack**:
    - Request auth token claiming `email: "kishukishorsv123@gmail.com"` with `email_verified: false`.
    - Expected Result: `PERMISSION_DENIED` (verified email enforcement).

12. **Blanket Query Scraping**:
    - Target: Query on `/notifications` or private donor lists without scoping to `userId == request.auth.uid`.
    - Expected Result: `PERMISSION_DENIED` (Query Enforcer).
