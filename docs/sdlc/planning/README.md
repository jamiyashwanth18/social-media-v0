# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Account sign-up and authentication: create an account, sign in, sign out, with session security (hashed passwords, session expiry).

Anyone can create an account with email and password, sign in, and sign out. Passwords are stored hashed and never shown; sessions expire; signing out ends the session. Assumption: email-based flows such as address verification and password reset are deferred in this Lightweight MVP because no transactional email provider is part of the delivered stack.

**Related:** US-001, US-002, US-003

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

User profiles: each user has a public profile (username, display name, bio); users view any profile and edit their own.

Each user has a public profile consisting of a unique username, a display name, and a short bio. Users can view any user's profile and edit their own.

**Related:** US-004, US-005

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Create and manage text posts: publish plain-text 'thoughts' up to ~500 characters, edit/delete own posts, with link/mention/hashtag handling.

Signed-in users can create plain-text posts up to roughly 500 characters, edit and delete their own posts, and no others. Posts are text only with no media uploads. Basic discovery handling is applied to links, @mentions and hashtags. Assumption: the character limit is taken as ~500 characters.

**Related:** US-006, US-007, US-008, US-009

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Feeds and post display: following feed, public/explore feed, both reverse-chronological, with consistent post display details.

Signed-in users see a following feed (posts from people they follow) and a public/explore feed (recent public posts), both reverse-chronological. Every post is displayed with its author, timestamp, text, like count and reply count.

**Related:** US-010, US-011, US-012

### PLAN-EPIC-005 · approved · source: planning:EPIC-005

Follow, like and reply: social interactions that feed into the following feed and post display counts.

Signed-in users can follow and unfollow other users, like and unlike posts, and reply to posts. Like and reply counts update accordingly and feed into post display.

**Related:** US-013, US-014, US-015

### PLAN-EPIC-006 · approved · source: planning:EPIC-006

Privacy notice and policy: cookie/consent notice and an accessible privacy policy page, aligned with GDPR/CCPA-style expectations.

To align with GDPR/CCPA-style expectations for a global audience, the site shows a cookie/consent notice to visitors and provides an accessible privacy policy page. Assumption: broader privacy rights such as full account deletion and data export are part of the wider product vision but are deferred beyond this Lightweight MVP scope.

**Related:** US-016, US-017
<!-- sdlc:auto:end narrative -->
