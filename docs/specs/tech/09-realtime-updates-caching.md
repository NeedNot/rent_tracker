## 9. Realtime updates & caching

Status: Agreed

**Behavior**

- **Room is the app's single source of truth (decided)**, the same pattern as 100-photos. A screen's repository collects its Convex subscription and writes each result into Room; the screen only ever observes Room. Online, Room updates within the realtime target; offline, the screen keeps showing the last rows it had. One read path, so offline needs no special screens.
- **What Room stores:** normalized tables, one per kind of thing (area 11), plus the pending-payments table (area 10).
- **Cache whatever is loaded, keep it, let it go stale (decided).** Nothing is prefetched. Anything the member has opened stays available offline, read-only, until sign-out or removal from that group, however old it is.
- **Offline banner (decided):** "Offline · last updated 2h ago", using the oldest data on the current screen.
- **What can be edited offline:** only logging a payment (and editing or cancelling one's own pending payments), as the product spec decided. Every other action is hidden while offline.

**Edge cases & risks**

- A tenant whose group list was never opened on this phone cannot be picked offline, so a payment for them cannot be logged until the phone is back online.
- Cached data can be days old; the banner's age is the only guard against quoting an old balance.

**Open questions**

None — all decided.
