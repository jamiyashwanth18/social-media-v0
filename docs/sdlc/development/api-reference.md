# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:130` | — |
| GET | /auth/me | me | `backend/app/auth.py:138` | — |
| GET | /health | health | `backend/app/main.py:87` | Liveness probe, and the only route here that is not a stub. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /follows/{username}
- DELETE /posts/{id}
- DELETE /posts/{id}/like
- DELETE /replies/{id}
- GET /feed/explore
- GET /feed/following
- GET /hashtags/{tag}/posts
- GET /posts/{id}
- GET /posts/{id}/replies
- GET /users/{username}
- GET /users/{username}/posts
- PATCH /posts/{id}
- PATCH /users/me
- POST /auth/logout
- POST /auth/signup
- POST /follows/{username}
- POST /posts
- POST /posts/{id}/like
- POST /posts/{id}/replies

**Code only:**

- GET /auth/me
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `588da4c`
<!-- sdlc:auto:end source -->
