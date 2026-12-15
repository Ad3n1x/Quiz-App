# QZ — Enterprise Readiness Programme

This is an engineering roadmap, not a certification or a claim that the current product is enterprise-ready.

## Completed in this branch
- [x] Multiplayer room API responses now remove answer keys from question objects.
- [x] Realtime room update events now use the same sanitized room representation.
- [x] Room join responses now use the sanitized representation.
- [x] Production startup now fails closed without explicit frontend origins and persistent PostgreSQL storage.
- [x] Remote PostgreSQL connections require certificate verification.
- [x] Add baseline security headers, a bounded JSON body size and cryptographically generated room PINs.
- [x] Disable unverified client-submitted daily scores until server-verifiable challenge attempts exist.
- [x] Replace host-name-only start/advance checks with a 256-bit server-issued host token; store only its SHA-256 digest and compare digests in constant time. The token is returned only at room creation and excluded from room/realtime payloads.
- [x] Require a separate 256-bit player token for answer submissions; store only its digest and exclude it from room/realtime player objects. The token is returned only to the joining player.
- [x] Authenticate Socket.IO handshakes using a valid host or player token, join only the authorized room channel, and remove the unauthenticated subscription registration/removal endpoints.
- [x] Remove submitted-answer maps and per-player answer selections from public room/realtime payloads until results are revealed.
- [x] Add backend integration tests covering host/player token separation, answer-key and live-answer privacy, and authorized/unauthorized socket handshakes.
- [ ] Add automated regression tests proving no answer key appears in HTTP or realtime payloads.

## P0 — Integrity and security
- [ ] Add host-token rotation/revocation and a safe host-recovery flow. Existing rooms created before this change have no host token; recreate those rooms.
- [ ] Add host/player token rotation, revocation and authenticated recovery/rejoin flows. Credentials expire after 24 hours; tokens are held in the active client session, so losing one requires rejoining or recreating the room.
- [ ] Add player-token rotation/revocation, reconnect recovery and expiry. A player who loses the in-memory token must rejoin; existing players in rooms created before this change cannot submit answers.
- [ ] Restore daily score submissions only after server-verifiable attempts exist: issue a challenge/attempt token, record answer events and timing server-side, calculate score on the server, and make submissions idempotent. Client score writes are deliberately disabled in the meantime.
- [ ] Restrict HTTP, Socket.IO and subscription CORS to explicit production origins; remove permissive true defaults in production.
- [ ] Authorize every realtime subscription against a room/player credential; do not trust caller-supplied connection IDs.
- [ ] Add shared rate limits for room creation/join, answer attempts, subscriptions and score submissions.
- [ ] Validate room/question payloads, request sizes, state transitions and dates with a schema at every boundary.
- [ ] Add audit metadata for privileged room actions without storing unnecessary personal data.

## P1 — Learning quality and resilience
- [ ] Keep the daily challenge category stable during feed outages; return a clear unavailable/retry state or a curated general-knowledge fallback, never unrelated subject questions.
- [ ] Validate question count, answer index, unique options, duplicate questions, source URL and freshness before publishing a daily set.
- [ ] Add curated, reviewed question banks with explanations and source/provenance metadata.
- [ ] Implement the Adaptive Knowledge and Retention Engine: topic mastery, spaced retrieval, weak-area diagnosis, calibrated difficulty and progress over time.
- [ ] Track learning outcomes (delayed retention and topic mastery), not only immediate scores.
- [ ] Add fairness controls for ties, retries, duplicate identities and leaderboard abuse.

## P2 — Platform operations
- [ ] Require durable PostgreSQL storage in production; explicitly label in-memory mode as development-only.
- [ ] Add database migrations, backups, restore drills and retention policies.
- [ ] Add health/readiness checks, structured redacted logs, metrics, alerting and incident runbooks.
- [ ] Add CI for lint/typecheck/unit/integration tests and deployment smoke tests.
- [ ] Test keyboard, screen-reader, mobile, low-bandwidth and reduced-motion experiences.
- [ ] Run load and concurrency tests for rooms, realtime subscriptions and leaderboard queries.

## Release gate
Do not claim enterprise readiness until P0 controls are deployed and independently verified, score integrity is server-enforced, the production persistence mode is confirmed, and P1/P2 evidence is recorded.