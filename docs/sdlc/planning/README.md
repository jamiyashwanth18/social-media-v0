# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Lets anyone create an account with email and password, sign in, and sign out, with hashed password storage and session expiry as checkable outcomes.

Goal: any visitor can sign up with email/password, sign in, and sign out; sessions expire and passwords are never stored or shown in plain form. Assumption noted in input: email-based flows (address verification, password reset) are deferred in this Lightweight MVP because no transactional email provider is part of the delivered stack, so those are not available in this version.

**Related:** US-001, US-002, US-003

### EPIC-002 · approved · source: planning:EPIC-002

Gives every user a public profile (username, display name, bio) that anyone can view and only the owner can edit.

Goal: each user has a public profile consisting of a unique username, display name, and short bio; any visitor or user can view a profile, but only the owning user can edit it.

**Related:** US-004, US-005

### EPIC-003 · approved · source: planning:EPIC-003

Covers creating, editing, and deleting plain-text posts up to ~500 characters, plus discovery handling for links, @mentions, and #hashtags.

Goal: signed-in users can write and publish text-only 'thoughts' (no media uploads), edit and delete only their own posts, and have links/@mentions/#hashtags recognized for navigation and discovery. Assumption noted in input: the character limit is taken as ~500 characters.

**Related:** US-006, US-007, US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Provides a following feed and a public/explore feed, both reverse-chronological, with consistent post display details across both.

Goal: signed-in users see a following feed (posts from people they follow) and a public/explore feed (recent public posts), both ordered reverse-chronologically; every post displayed shows author, timestamp, text, like count, and reply count.

**Related:** US-010, US-011, US-012

### EPIC-005 · approved · source: planning:EPIC-005

Adds social interaction: following/unfollowing users, liking/unliking posts, and replying to posts, with counts feeding back into post display.

Goal: signed-in users can follow and unfollow other users, like and unlike posts, and reply to posts; like and reply counts update accordingly and are reflected wherever posts are displayed.

**Related:** US-013, US-014, US-015

### EPIC-006 · approved · source: planning:EPIC-006

Adds a cookie/consent notice and an accessible privacy policy page to align with GDPR/CCPA-style expectations for a global audience.

Goal: show visitors a cookie/consent notice and provide a readable privacy policy page describing data collection and use. Assumption noted in input: broader privacy rights such as full account deletion and data export are part of the wider product vision but are deferred beyond this Lightweight MVP scope.

**Related:** US-016, US-017

### SPRINT-1 · approved · source: planning:Sprint 1

First sprint of the approved v1 plan, capacity 20, focused on account sign-up/sign-in/out with session security plus the privacy policy page.

Goal (as stated): 'Account sign-up, sign-in/out with session security, and the privacy policy page.' Capacity: 20 points. Goal text maps to EPIC-001's stories (US-001, US-002, US-003) and the privacy policy page story (US-017).

**Related:** EPIC-001, US-001, US-002, US-003, US-017

### SPRINT-2 · approved · source: planning:Sprint 2

Second sprint of the approved v1 plan, capacity 20, focused on core post creation, profile viewing/editing, and the cookie consent notice.

Goal (as stated): 'Core post creation, profile viewing/editing, and cookie consent notice.' Capacity: 20 points. Goal text maps to US-006 (create a text post), US-004/US-005 (view/edit profile), and US-016 (cookie/consent notice).

**Related:** EPIC-002, EPIC-003, US-004, US-005, US-006, US-016

### SPRINT-3 · approved · source: planning:Sprint 3

Third sprint of the approved v1 plan, capacity 20, focused on post editing/deletion, link/mention/hashtag discovery, post display details, and the explore feed.

Goal (as stated): 'Post editing/deletion, link/mention/hashtag discovery, post display details, and the explore feed.' Capacity: 20 points. Goal text maps to US-007 (edit post), US-008 (delete post), US-009 (links/mentions/hashtags), US-012 (post display details), and US-010 (explore feed).

**Related:** US-007, US-008, US-009, US-012, US-010

### SPRINT-4 · approved · source: planning:Sprint 4

Fourth sprint of the approved v1 plan, capacity 20, focused on follow/unfollow, the following feed, likes and replies.

Goal (as stated): 'Follow/unfollow, following feed, likes and replies.' Capacity: 20 points. Goal text maps to US-013 (follow/unfollow), US-011 (following feed), US-014 (likes), and US-015 (replies).

**Related:** US-013, US-014, US-015, US-011
<!-- sdlc:auto:end narrative -->
