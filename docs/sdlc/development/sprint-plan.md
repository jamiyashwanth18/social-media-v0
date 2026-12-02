# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Account sign-up, sign-in/out with session security, and the privacy policy page.

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 8 | backend-agent | — |
| ↳ US-001-T1 | Task | Design users and sessions schema with password hashing | — | backend-agent | — |
| ↳ US-001-T2 | Task | Implement POST /auth/signup endpoint with validation | — | backend-agent | — |
| ↳ US-001-T3 | Task | Build sign-up form and redirect to home feed | — | frontend-agent | — |
| US-002 | Story | Sign in to an existing account | 5 | backend-agent | US-001 |
| US-003 | Story | Sign out and session expiry | 5 | backend-agent | US-001, US-002 |
| US-017 | Story | Privacy policy page | 2 | frontend-agent | — |

## Sprint 2: Sprint 2

Core post creation, profile viewing/editing, and cookie consent notice.

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-004 | Story | View a user profile | 5 | frontend-agent | US-001 |
| US-005 | Story | Edit my own profile | 3 | frontend-agent | US-001, US-004 |
| US-006 | Story | Create a text post | 8 | backend-agent | US-001 |
| ↳ US-006-T1 | Task | Add posts and post_hashtags schema with character-limit constraint | — | backend-agent | — |
| ↳ US-006-T2 | Task | Implement POST /posts endpoint with validation and hashtag extraction | — | backend-agent | — |
| ↳ US-006-T3 | Task | Build post composer UI with character counter and publish action | — | frontend-agent | — |
| US-016 | Story | Cookie / consent notice | 3 | frontend-agent | — |

## Sprint 3: Sprint 3

Post editing/deletion, link/mention/hashtag discovery, post display details, and the explore feed.

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | Edit my own post | 3 | backend-agent | US-006 |
| US-008 | Story | Delete my own post | 3 | backend-agent | US-006 |
| US-009 | Story | Links, mentions and hashtags for discovery | 5 | backend-agent | US-006 |
| US-010 | Story | View the public/explore feed | 5 | backend-agent | US-006 |
| US-012 | Story | Post display details | 3 | frontend-agent | US-006 |

## Sprint 4: Sprint 4

Follow/unfollow, following feed, likes and replies.

Capacity: 20 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-011 | Story | View my following feed | 5 | backend-agent | US-013, US-006 |
| US-013 | Story | Follow and unfollow users | 5 | backend-agent | US-004 |
| US-014 | Story | Like and unlike posts | 3 | backend-agent | US-006 |
| US-015 | Story | Reply to posts | 5 | backend-agent | US-006 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
