# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-OVERVIEW · approved · source: architecture:summary

Text-only social network as a responsive React 19 SPA on one origin talking to a FastAPI JSON API on another, backed by one PostgreSQL 16 database on AWS. Covers signup/login, ~500-char text posts, follow/like/reply, and reverse-chronological explore/following feeds.

Approved architecture v1. Auth uses server-side sessions with an opaque bearer token (no cross-origin cookies). Links, @mentions and #hashtags are parsed at display/query time; hashtag discovery is backed by a join table (post_hashtags). A cookie/consent notice and privacy policy support GDPR/CCPA expectations, with data hosted in a single chosen AWS region. Explicitly no cache, queue, search or email service is used, matching the approved stack.

**Related:** ARCH-COMP-WEB, ARCH-COMP-API, ARCH-COMP-DB

### ARCH-COMP-WEB · approved · source: architecture:components:web_frontend

Web SPA built in React 19: responsive single-page app for feeds, profiles, composer, follow/like/reply controls, cookie consent and privacy policy.

Stores the opaque session token client-side and sends it as `Authorization: Bearer <token>` on every API call. Renders links, @mentions and #hashtags as navigable elements.

**Related:** ARCH-COMP-API, ARCH-TECH-FRONTEND

### ARCH-COMP-API · approved · source: architecture:components:api_backend

Social API built in FastAPI 0.115: JSON endpoints for auth/sessions, posts CRUD, profiles, feeds, follows, likes, replies and hashtag lookup.

Validates input (500-char post limit, required fields, password length), hashes passwords, issues and revokes opaque session tokens, enforces owner-only edit/delete on posts and replies, and parses hashtags/mentions on write.

**Related:** ARCH-COMP-WEB, ARCH-COMP-DB, ARCH-TECH-BACKEND

### ARCH-COMP-DB · approved · source: architecture:components:database

PostgreSQL 16 database storing users, password hashes, sessions, posts, follows, likes, replies and the post-hashtag index.

Handles joins and counts for feed building and reverse-chronological ordering of explore/following/hashtag feeds.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL, ARCH-TECH-DATABASE

### ARCH-FLOW-SIGNUP · approved · source: architecture:critical_paths:signup_and_session

Critical path: visitor signs up and the app establishes a session.

Visitor submits email, password and username. The API validates uniqueness and length, hashes the password, creates the user, mints an opaque session token with an expiry, and returns it in the response body. The SPA stores the token and routes to the home feed. The password hash is never returned to the client.

**Related:** ARCH-COMP-API, ARCH-COMP-DB, ARCH-DATA-MODEL

### ARCH-FLOW-CREATE-POST · approved · source: architecture:critical_paths:create_post_with_parsing

Critical path: signed-in user publishes a text post with mention/hashtag parsing.

A signed-in user publishes text within the 500-character limit. The API authenticates the bearer token, rejects empty/whitespace/over-limit text, stores the post, extracts #hashtags into the post_hashtags index table so hashtag feeds can find it, and returns the created post for prepend at the top of the explore feed and the author's profile.

**Related:** ARCH-COMP-API, ARCH-COMP-DB, ARCH-DATA-MODEL

### ARCH-DATA-MODEL · approved · source: architecture:entities

Relational data model: 7 tables covering users, sessions, posts, replies, likes, follows and a hashtag index.

users(id, email, password_hash, username, display_name, bio, created_at); sessions(token, user_id, created_at, expires_at); posts(id, author_id, text, is_edited, created_at, updated_at); replies(id, post_id, author_id, text, created_at); likes(id, user_id, post_id, created_at); follows(id, follower_id, followee_id, created_at); post_hashtags(post_id, tag).

**Related:** ARCH-COMP-DB

### ARCH-API-AUTH · approved · source: architecture:endpoints:auth

Authentication endpoints for account creation, sign-in and sign-out via opaque session tokens.

POST /auth/signup - create account; validates unique email/username and password length, returns opaque session token. POST /auth/login - sign in with email and password; generic error on mismatch (does not reveal which field was wrong). POST /auth/logout - revoke the current session token on the server.

**Related:** ARCH-COMP-API, ARCH-FLOW-SIGNUP, ARCH-DATA-MODEL

### ARCH-API-PROFILE · approved · source: architecture:endpoints:profiles

Endpoints for viewing and editing public profiles and listing a user's posts.

GET /users/{username} - public profile with username, display name, bio; 404 if unknown. GET /users/{username}/posts - a user's posts, reverse-chronological, with counts. PATCH /users/me - edit own display name and/or bio within length limits.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL

### ARCH-API-POSTS · approved · source: architecture:endpoints:posts

CRUD endpoints for text posts up to 500 characters, with owner-only edit/delete.

POST /posts - create a text post up to 500 chars; rejects empty/whitespace/over-limit. GET /posts/{id} - single post with author, timestamp, text, like and reply counts, edited flag. PATCH /posts/{id} - author-only edit of post text; marks post as edited. DELETE /posts/{id} - author-only delete; removes the post from profile and all feeds.

**Related:** ARCH-COMP-API, ARCH-FLOW-CREATE-POST, ARCH-DATA-MODEL

### ARCH-API-FEEDS · approved · source: architecture:endpoints:feeds

Feed endpoints for site-wide explore, personalized following, and hashtag-filtered browsing, all reverse-chronological.

GET /feed/explore - recent public posts site-wide, reverse-chronological. GET /feed/following - posts from followed users, reverse-chronological; empty state when following no one. GET /hashtags/{tag}/posts - public posts containing a hashtag, reverse-chronological.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL

### ARCH-API-LIKES · approved · source: architecture:endpoints:likes

Endpoints to like and unlike a post, with idempotent counting.

POST /posts/{id}/like - like a post; idempotent, no double-count. DELETE /posts/{id}/like - remove own like; decrements count.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL

### ARCH-API-REPLIES · approved · source: architecture:endpoints:replies

Endpoints to reply to a post and manage replies.

POST /posts/{id}/replies - reply to a post with text within 500 chars; increases reply count. GET /posts/{id}/replies - replies to a post, reverse-chronological, with author and timestamp. DELETE /replies/{id} - author-only delete of a reply; decreases parent reply count.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL

### ARCH-API-FOLLOWS · approved · source: architecture:endpoints:follows

Endpoints to follow and unfollow other users.

POST /follows/{username} - follow a user; no self-follow. DELETE /follows/{username} - unfollow a user; their posts leave the following feed.

**Related:** ARCH-COMP-API, ARCH-DATA-MODEL

### ARCH-DEPLOY · approved · source: architecture:deployment_nodes

Three deployment nodes on AWS: static SPA hosting, a containerized API service, and a managed Postgres database.

SPA Hosting: S3 + CloudFront serving a static React 19 build produced by Vite. API Service: AWS App Runner running FastAPI 0.115 on Uvicorn with Python 3.12, in a container. Database: Amazon RDS for PostgreSQL 16.

**Related:** ARCH-COMP-WEB, ARCH-COMP-API, ARCH-COMP-DB, ARCH-TECH-CLOUD

### ARCH-TECH-FRONTEND · approved · source: architecture:technology_decisions:frontend

Frontend chosen: React 19 (alternatives considered: Vue, Svelte).

Builds the live, component-driven feed, profiles and composer as a Vite-built SPA served from CloudFront. Stores the opaque session token and sends it as a Bearer header; reads the API base URL from VITE_API_BASE_URL.

**Related:** ARCH-COMP-WEB, ARCH-DEPLOY

### ARCH-TECH-BACKEND · approved · source: architecture:technology_decisions:backend

Backend chosen: FastAPI 0.115 (alternatives considered: Django REST Framework, Express).

Implements JSON endpoints for posts, feeds, follows, likes and replies with Pydantic validation for the 500-char limit and required fields, and serves many concurrent feed readers efficiently via async Uvicorn.

**Related:** ARCH-COMP-API, ARCH-DEPLOY

### ARCH-TECH-DATABASE · approved · source: architecture:technology_decisions:database

Database chosen: PostgreSQL 16 (alternatives considered: MySQL, SQLite).

Stores relational data (users, posts, likes, replies, follows, hashtag index) and computes counts and reverse-chronological feeds with joins. Unique constraints enforce one-like-per-user and no duplicate follow. Hashtag discovery is served by the post_hashtags table, so no separate search service is needed.

**Related:** ARCH-COMP-DB, ARCH-DATA-MODEL, ARCH-DEPLOY

### ARCH-TECH-CLOUD · approved · source: architecture:technology_decisions:cloud

Cloud provider chosen: AWS (alternatives considered: Google Cloud, Azure).

RDS PostgreSQL in a chosen region meets GDPR/CCPA data-residency expectations; CloudFront serves the responsive SPA globally with low latency; App Runner runs the API container with auto-scaling for public-feed read load.

**Related:** ARCH-DEPLOY
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_frontend | Web SPA | React 19 | Responsive single-page app for feeds, profiles, post composer, follow/like/reply controls, cookie consent and privacy policy. Stores the opaque session token and sends it as Authorization: Bearer on every API call. Renders links, @mentions and #hashtags as navigable elements. | api_backend |
| api_backend | Social API | FastAPI 0.115 | JSON API for auth/sessions, posts CRUD, profiles, feeds, follows, likes, replies and hashtag lookup. Validates input (500-char limit, required fields, password length), hashes passwords, issues and revokes opaque session tokens, enforces owner-only edit/delete, and parses hashtags/mentions on write. | database |
| database | PostgreSQL Database | PostgreSQL 16 | Stores users, password hashes, sessions, posts, follows, likes, replies and post-hashtag index. Handles joins and counts for feed building and reverse-chronological ordering. | — |

```mermaid
graph TD
  c_web_frontend["Web SPA"]
  c_api_backend["Social API"]
  c_database["PostgreSQL Database"]
  c_web_frontend --> c_api_backend
  c_api_backend --> c_database
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign up and establish session

Visitor submits email, password and username. The API validates uniqueness and length, hashes the password, creates the user, mints an opaque session token with an expiry, and returns it in the body. The SPA stores the token and routes to the home feed. The password hash is never returned.

- **Components:** web_frontend, api_backend, database
- **Modules:** auth.router, auth.service, security.hashing, security.sessions, users.repository
- **Key functions:** signup(email, password, username), hash_password(password), create_session(user_id, ttl), is_email_taken(email), is_username_taken(username)

```mermaid
sequenceDiagram
  participant U as SPA
  participant A as API
  participant D as PostgreSQL
  U->>A: POST /auth/signup email, password, username
  A->>D: check email and username uniqueness
  D-->>A: both available
  A->>A: validate length, hash password
  A->>D: insert user with password_hash
  A->>D: insert session token with expires_at
  D-->>A: session stored
  A-->>U: 201 token and public profile, no hash
  U->>U: store token and go to home feed
```

### Create a text post with mention and hashtag parsing

A signed-in user publishes text within the 500-character limit. The API authenticates the bearer token, rejects empty/whitespace/over-limit text, stores the post, extracts #hashtags into the index table so hashtag feeds can find it, and returns the created post for prepend at the top of the explore feed and author profile.

- **Components:** web_frontend, api_backend, database
- **Modules:** posts.router, posts.service, text.parser, auth.dependency, posts.repository
- **Key functions:** authenticate(bearer_token), create_post(user_id, text), validate_text(text), extract_hashtags(text), index_post_hashtags(post_id, tags)

```mermaid
sequenceDiagram
  participant U as SPA
  participant A as API
  participant D as PostgreSQL
  U->>A: POST /posts Bearer token, text
  A->>D: look up session by token and expiry
  D-->>A: valid, user resolved
  A->>A: trim text, reject empty or over 500 chars
  A->>D: insert post
  A->>A: extract hashtags
  A->>D: insert post_hashtags rows
  D-->>A: committed
  A-->>U: 201 post with author, timestamp, counts zero
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Hosting | S3 + CloudFront | Static React 19 build (Vite) | CDN edge cached, global | dev |
| API Service | AWS App Runner (container) | FastAPI 0.115 on Uvicorn, Python 3.12 | Horizontal auto-scale on request concurrency | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance (dev), vertical; region chosen for GDPR/CCPA residency | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Hosting | API Service | HTTPS |
| API Service | Database | TLS (PostgreSQL wire protocol) |

```mermaid
graph LR
  n_SPA_Hosting["SPA Hosting<br/>S3 + CloudFront"]
  n_API_Service["API Service<br/>AWS App Runner (container)"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_SPA_Hosting -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS (PostgreSQL wire protocol)"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
