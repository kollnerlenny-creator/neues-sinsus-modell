# Security Spec: SINUS 2035 (Live-Umfrage, Admin-CMS & Besucher-Statistik)

## Data Invariants
1. No PII (email, name, phone, IP, UID) is stored on `/surveys/{surveyCode}`, `/surveys/{surveyCode}/responses/{responseId}`, `/siteContent/{sectionId}`, `/siteAnalyticsPresence/{sessionId}`, `/siteAnalyticsDaily/{dayKey}`, or `/siteAnalyticsHourly/{hourKey}`.
2. Top-level `/surveys`, `/siteContent`, and `/admins` cannot be listed (`allow list: if false;`).
3. Every response in `/surveys/{surveyCode}/responses/{responseId}` requires an existing `active` parent `/surveys/{surveyCode}` document (Master Gate).
4. `code == surveyCode` on `SurveySession`, `surveyCode == surveyCode && clientId == responseId` on `SurveyResponse`, `sectionId == sectionId` on `SiteContent`, `sessionId == sessionId` on `AnalyticsPresence`, `dayKey == dayKey` on `AnalyticsDaily`, and `hourKey == hourKey` on `AnalyticsHourly`.
5. `uX`, `uY`, `uZ` are strictly bounded numbers `[0, 100]`, `milieuId` is restricted to the 6 valid 2035 milieu IDs, and `createdAt == request.time`.
6. `/siteContent/{sectionId}` documents are strictly bounded to the 7 valid section IDs (`meta`, `milieus_2035`, `milieus_2026`, `axes_rifts`, `transformation`, `distribution`, `self_test`), publicly readable via `allow get`, and writable (`create`, `update`, `delete`) exclusively by a verified Admin (`request.auth.token.email_verified == true && request.auth.token.email.lower() in ['m91681001@gmail.com', 'lenny.koellner@gmail.com']` or an existing `/admins/{uid}` record).
7. Every `/siteContent/{sectionId}` write validates `updatedBy == request.auth.uid`, `updatedAt == request.time`, exact allowed keys (`hasAll` + `hasOnly`), string `.size()` limits, bounded array/map sizes with element type checks, and immutable `sectionId` on update.
8. `/siteAnalyticsPresence/{sessionId}` stores only anonymous per-tab session IDs and coarse enums (`deviceType`, `os`, `browser`, `currentSection`), restricts `get`/`list`/`delete` exclusively to verified Admins (`isAdmin()`), and validates immutable `startedAt == request.time` plus server-enforced `lastSeenAt == request.time`.
9. `/siteAnalyticsDaily/{dayKey}` and `/siteAnalyticsHourly/{hourKey}` store only aggregated integer buckets, restrict `get`/`list` exclusively to verified Admins (`isAdmin()`), and enforce strict `+1` counter advancement bounds per request with server-enforced `updatedAt == request.time`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` or `update` on `/siteContent/meta`.
2. Signed-in non-admin user (`other@example.com`, `email_verified: true`) attempting `update` on `/siteContent/milieus_2035`.
3. Spoofed email attack (`m91681001@gmail.com` with `email_verified: false`) attempting `update` on `/siteContent/meta`.
4. Shadow/ghost key injection (`isAdminOverride: true`) in `/siteContent/meta`, `/surveys/{code}`, or `/siteAnalyticsDaily/{dayKey}`.
5. Path poisoning (`sectionId` = `"invalid_section"` or `dayKey` = `"not-a-date"`) on `/siteContent/{sectionId}` or `/siteAnalyticsDaily/{dayKey}`.
6. Key mismatch (`doc path` != `data.sessionId` / `data.dayKey` / `data.sectionId`).
7. Identity spoofing (`updatedBy` != `request.auth.uid`) on `/siteContent/meta`.
8. Client-forged timestamp (`updatedAt` / `lastSeenAt` != `request.time`).
9. Oversized string DoS (>10 KB title) on `/siteContent/meta` (`heroHeadline`).
10. Counter inflation attack (`views: 5000` on create or `+100` on update) on `/siteAnalyticsDaily/{dayKey}` or `/siteAnalyticsHourly/{hourKey}`.
11. Self-promotion attack: signed-in user attempting `create` on `/admins/{uid}`.
12. Unauthorized analytics scraping: unauthenticated or non-admin `get` / `list` on `/siteAnalyticsPresence`, `/siteAnalyticsDaily`, or `/siteAnalyticsHourly`.
