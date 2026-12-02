# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001, US-001-T1, US-001-T2, US-001-T3 | 1 | POST /auth/signup, api_backend, database, sessions, users, web_frontend | backend/alembic/versions/0002_add_username.py, backend/app/auth.py, backend/app/errors.py, backend/app/main.py, backend/app/models.py +21 more | 6c91181 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 47acb7a25db5 |
| US-002 | EPIC-001 | Sign in to an existing account | US-002 | 1 | POST /auth/login, api_backend, sessions, users, web_frontend | backend/app/auth.py, backend/app/errors.py, backend/tests/integration/test_auth.py, backend/tests/unit/test_auth_service.py, frontend/src/api/openapi.json +3 more | 72687a2 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 47acb7a25db5 |
| US-003 | EPIC-001 | Sign out and session expiry | US-003 | 1 | POST /auth/logout, api_backend, sessions, web_frontend | backend/alembic/versions/0003_add_sessions.py, backend/app/auth.py, backend/app/errors.py, backend/app/main.py, backend/app/models.py +12 more | c7f8ea3 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 47acb7a25db5 |
| US-004 | EPIC-002 | View a user profile | US-004 | 2 | GET /users/{username}, GET /users/{username}/posts, api_backend, posts, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-005 | EPIC-002 | Edit my own profile | US-005 | 2 | PATCH /users/me, api_backend, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-006 | EPIC-003 | Create a text post | US-006, US-006-T1, US-006-T2, US-006-T3 | 2 | POST /posts, api_backend, database, post_hashtags, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-007 | EPIC-003 | Edit my own post | US-007 | 3 | PATCH /posts/{id}, api_backend, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-003 | Delete my own post | US-008 | 3 | DELETE /posts/{id}, api_backend, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-009 | EPIC-003 | Links, mentions and hashtags for discovery | US-009 | 3 | GET /hashtags/{tag}/posts, api_backend, post_hashtags, posts, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-010 | EPIC-004 | View the public/explore feed | US-010 | 3 | GET /feed/explore, api_backend, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-004 | View my following feed | US-011 | 4 | GET /feed/following, api_backend, follows, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Post display details | US-012 | 3 | posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-005 | Follow and unfollow users | US-013 | 4 | DELETE /follows/{username}, POST /follows/{username}, api_backend, follows, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-014 | EPIC-005 | Like and unlike posts | US-014 | 4 | DELETE /posts/{id}/like, POST /posts/{id}/like, api_backend, likes, posts, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-015 | EPIC-005 | Reply to posts | US-015 | 4 | DELETE /replies/{id}, GET /posts/{id}/replies, POST /posts/{id}/replies, api_backend, posts, replies, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-016 | EPIC-006 | Cookie / consent notice | US-016 | 2 | web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-017 | EPIC-006 | Privacy policy page | US-017 | 1 | web_frontend | frontend/src/App.tsx, frontend/src/screens/PrivacyPolicy.test.tsx | 994ac24 | delivered | skipped | 0 | No tests | 0/1 tested · 0/1 passing | 47acb7a25db5 |
<!-- sdlc:auto:end matrix -->
