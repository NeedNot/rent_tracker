## 10. Offline payment logging

Status: Agreed

**From the product spec:** only payment logging works offline; a pending payment is clearly labelled, affects no balance, total or color, is visible only on the phone that logged it, and can be edited or cancelled there; on sync the duplicate check runs again; a payment rejected on sync (permission lost, tenant archived or moved) stays marked Rejected until dismissed; "when logged" is the server's time of acceptance.

**Behavior**

- Pending payments live in a Room table with the same fields as `payments.log`, a `clientId`, and a status: Pending, Needs confirmation, Rejected.
- Sync runs as soon as the connection returns while the app is open, and through WorkManager (network required) when it is closed. Each payment is sent on its own, oldest first; one failing does not block the others.
- The `clientId` makes a retried send safe: the server never logs it twice.
- A pending payment is deleted from the phone the moment the server accepts it; the live screen then shows the real one.

- **Sync problems while the app is closed raise a phone notification (decided):** "1 payment needs your attention — Apt 3B". Tapping it opens the payment with "Possible duplicate: save anyway?" or the rejection reason. This is a local notification from the phone, not a server push.
- **Signing out with unsynced payments asks first (decided):** "1 payment hasn't synced yet and will be lost if you sign out." with Stay signed in / Sign out anyway. Only "Sign out anyway" discards them.

**Open questions**

None — all decided.
