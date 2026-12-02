# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Product owner approved a fixed technology stack for the MVP; design and build must use exactly these choices.

Backend: FastAPI 0.115 -- chosen for quick build of posting/feed/follow/like/reply/report/moderation APIs, built-in validation (500-char limit, @mention/hashtag parsing), and handling many simultaneous feed readers. Cloud: AWS -- global regions for low-latency worldwide service, managed PostgreSQL, CDN for the responsive web app, and compliance certifications needed for GDPR/CCPA. Database: PostgreSQL 16 -- relational model fits users/follows/posts/likes/replies/reports, handles counts and feed-building joins, and scales from launch to a large global audience. Frontend: React 19 -- suited to a live, component-driven, constantly-updating feed on phones and desktops, with a large developer pool and ready-made UI components.

### REQ-SCOPE-001 · approved · source: requirements:scope

Defines the lightweight MVP's in-scope capabilities and explicit exclusions.

In scope: email/password sign-up and login; create/edit/delete text posts; user profile with username, display name, bio; edit own profile, delete own posts; public/explore feed (reverse-chronological); following feed; follow/unfollow; like/unlike; reply to posts; post display (author, timestamp, text, like count, reply count); link/@mention/#hashtag handling; cookie/consent notice; privacy policy page; ~500-character post limit; plain text only. Out of scope -- not to be designed or built: image/video/audio posting; reposting/sharing; native iOS/Android apps (web app only); private direct messaging; email (SendGrid removed from stack); cache (Redis removed); queue (Redis-as-queue removed); search (Meilisearch removed).

### REQ-FEAT-001 · approved · source: requirements:functional:sign-in-accounts

Covers account creation, sign-in, sign-out and session expiry.

Create an account: sign up with email, password (minimum length), unique username; rejected with a clear message if email is taken, password too short, or a required field is empty; on success user is signed in and taken to home feed. Sign in: email+password; wrong combination rejected with a single generic message that does not reveal which field was wrong. Sign out and session expiry: signing out ends the session; a session idle past its expiry is rejected and the user is prompted to sign in again before reaching account-only pages.

### REQ-FEAT-002 · approved · source: requirements:functional:profiles

Covers viewing any user's profile and editing one's own profile.

View a user profile: anyone can see username, display name, bio and the user's posts in reverse-chronological order; a non-existent username shows a clear not-found message. Edit my profile: signed-in users can edit their own display name and bio within an allowed length and save, with changes reflected on the profile; saving is rejected if the bio is too long; no edit controls appear on other users' profiles.

### REQ-FEAT-003 · approved · source: requirements:functional:writing-posts

Covers creating, editing, deleting posts, and handling of links/mentions/hashtags.

Create a text post: signed-in users publish plain text up to ~500 characters; empty/whitespace-only/over-limit posts are prevented, with over-limit amount shown; no media attachment option; published post appears at top of author's profile and the explore feed. Edit my own post: authors can edit their post's text within the limit; updated text is shown and the post is marked as edited; no edit control on others' posts. Delete my own post: authors can delete their own post after confirming, removing it from profile and all feeds; no delete control on others' posts. Links, mentions and hashtags: URLs become clickable links; @mentions of existing usernames link to profiles; clicking a #hashtag shows a reverse-chronological list of public posts containing it.

### REQ-FEAT-004 · approved · source: requirements:functional:feeds

Covers the explore feed, following feed, and the standard details shown on every post.

Explore feed: signed-in users see recent public posts site-wide, newest first; removed posts and posts from deleted accounts disappear on reload. Following feed: posts only from followed users, newest first; an empty-state message encourages following people or visiting explore when following no one. Post display details: every post in a feed or profile shows author display name and username, timestamp, text, current like count, current reply count, and is clearly marked if edited.

### REQ-FEAT-005 · approved · source: requirements:functional:interactions

Covers following/unfollowing users, liking/unliking posts, and replying to posts.

Follow and unfollow: signed-in users can follow another user so future posts appear in the following feed, and unfollow to remove them; no follow control is offered on one's own profile/posts. Like and unlike: liking increases the like count by one and marks the post as liked; unliking decreases it by one; liking an already-liked post does not double-count. Reply to posts: signed-in users reply with text within the character limit; the reply is saved under the post and increases its reply count; replies show newest first with author and timestamp; deleting one's own reply removes it and decreases the count.

### REQ-FEAT-006 · approved · source: requirements:functional:privacy-consent

Covers the cookie/consent notice and the privacy policy page.

Cookie and consent notice: visitors who have not responded see a notice on every page with a link to the privacy policy and a way to accept or decline; once responded, it is not shown again in the same browser. Privacy policy page: a readable page, reachable from anywhere on the site, describes what data is collected and how it is used.

### REQ-NFR-001 · approved · source: requirements:NFR-001

[security] Passwords must be stored only as hashes.

Account passwords are stored only in hashed form and are never returned or displayed anywhere in the app; a new account's password cannot be read back after it is set.

### REQ-NFR-002 · approved · source: requirements:NFR-002

[security] Sessions must expire and end cleanly on sign-out.

A signed-in user's session ends on sign-out; a session reaching its expiry time without activity is rejected, requiring sign-in again before reaching account-only pages, so nobody else can use the account on the same device.

### REQ-NFR-003 · approved · source: requirements:NFR-003

[security] Sign-in failures must show a generic error.

A failed sign-in shows a single generic invalid-credentials message that does not reveal whether the email or the password was wrong.

### REQ-NFR-004 · approved · source: requirements:NFR-004

[security] Only content owners can edit or delete their own content.

Only the author of a post can edit or delete it, and only the owner of a profile can edit it; edit and delete controls are never offered to other users viewing that content.

### REQ-NFR-005 · approved · source: requirements:NFR-005

[compatibility] Must be a responsive web app, no native app.

The site is delivered as a responsive web application that works well in both mobile and desktop browsers, with no native mobile app.

### REQ-NFR-006 · approved · source: requirements:NFR-006

[compliance] Personal data handling must align with GDPR/CCPA-style expectations.

Because the site serves a global audience, personal data is handled in line with GDPR/CCPA-style expectations, including storing personal data in a chosen region, alongside the cookie/consent notice and privacy policy.

### REQ-NFR-007 · approved · source: requirements:NFR-007

[performance] Feeds must stay responsive for many simultaneous readers worldwide.

Users across the world can load their feeds and profiles with low latency, and the public/explore feed stays responsive under the many simultaneous readers a public feed attracts.

### REQ-NFR-008 · approved · source: requirements:NFR-008

[security, accepted risk] No email verification or password reset in this version.

Email address verification and reset-by-email are not available because no transactional email provider is part of the delivered stack; this is an accepted limitation for the MVP.

### REQ-NFR-009 · approved · source: requirements:NFR-009

[privacy, accepted risk] Account deletion and data export are deferred.

Full account deletion and personal data export are deferred beyond this lightweight MVP and are not provided in this version, even though they form part of the wider product vision.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-02

**Capabilities in scope:** Email and password sign-up and login, Create, edit and delete text posts (thoughts), User profile with username, display name and bio, Edit own profile and delete own posts, Public / explore feed, reverse-chronological, Following feed from people you follow, Follow and unfollow other users, Like and unlike posts, Reply to posts, Post display with author, timestamp, text, like count and reply count, Link, @mention and hashtag handling for discovery, Cookie / consent notice, Privacy policy page, ~500-character limit per post, Plain text posts only, no media uploads

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The server work here is straightforward web APIs: posting text, building reverse-chronological feeds, follows, likes, replies, reports and the moderation dashboard. FastAPI is quick to build these endpoints, validates incoming data (like the 500-character limit and @mention/hashtag parsing) out of the box, and handles the many simultaneous readers a public feed attracts efficiently. |
| cloud | AWS | You are targeting a global audience and need to store personal data in line with GDPR/CCPA, which means choosing where data lives and serving users worldwide with low latency. AWS has data-centre regions on every continent, a managed PostgreSQL service, a global content network for your responsive web app, and the compliance certifications regulators expect -- so it covers growth and privacy obligations without switching providers. |
| database | PostgreSQL | Everything in this product is structured and relational -- users follow users, posts have likes and replies, reports link to posts and moderators -- which is exactly what a relational database does well, and you already decided on one. PostgreSQL handles the counts, joins for feed-building and the account-deletion/data-export work cleanly, and it scales from launch to a large global audience without a rewrite. |
| frontend | React | Your product is an interactive, responsive feed that constantly updates as people post, like and reply, and must feel good on both phones and desktops without a native app. React is built for exactly this kind of live, component-driven interface and gives you the largest pool of developers and ready-made UI pieces, so you can build the feed, profiles and moderation dashboard quickly. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account Sign-up and Authentication

Anyone can create an account with an email address and password, sign in, and sign out. Sign-in and session security are expressed as checkable outcomes: passwords are stored hashed and never shown, sessions expire, and signing out ends the session. Assumption: email-based flows such as address verification and password reset are deferred in this Lightweight MVP because no transactional email provider is part of the delivered stack; email verification and reset-by-email are therefore not available in this version.

### US-001: Sign up with email and password

**Priority:** critical

> As a visitor, I want to create an account using my email address and a password, so that I can start posting and interacting on the site.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the sign-up page and am not signed in | I enter a valid, unused email address, a password of at least the minimum length (placeholder <chosen-password>), and a unique username | my account is created, I am signed in, and I am taken to my home feed |
| AC-002 | I am on the sign-up page | I enter an email address that is already registered | account creation is rejected and I see a message that the email is already in use |
| AC-003 | I am on the sign-up page | I submit a password that is shorter than the minimum length or leave a required field empty | account creation is rejected and I see which field is invalid |
| AC-004 | a new account has just been created | the account record is stored | the password is stored only in hashed form and is never returned or displayed anywhere |

### US-002: Sign in to an existing account

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can access my account and feeds.

| ID | Given | When | Then |
|---|---|---|---|
| AC-005 | I have a registered account | I submit my correct email and password (placeholder <chosen-password>) | I am signed in and taken to my home feed |
| AC-006 | I am on the sign-in page | I submit an email/password combination that does not match any account | sign-in is rejected and I see a generic invalid-credentials message that does not reveal which field was wrong |

### US-003: Sign out and session expiry

**Priority:** high

> As a signed-in user, I want to sign out and have my session end when it expires, so that my account cannot be used by someone else on my device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I am signed in | I choose to sign out | my session ends and I must sign in again to access account-only pages |
| AC-008 | I am signed in and my session has reached its expiry time without activity | I next try to access an account-only page | the expired session is rejected and I am prompted to sign in again |

## EPIC-002: User Profiles

Each user has a public profile consisting of a unique username, a display name, and a short bio. Users can view any user's profile and edit their own.

### US-004: View a user profile

**Priority:** high

> As a visitor or signed-in user, I want to view a user's public profile, so that I can learn who they are and see their posts.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | a user with a username, display name and bio exists | I open that user's profile page | I see their username, display name, bio, and their posts in reverse-chronological order |
| AC-010 | I open a profile URL for a username that does not exist | the page loads | I see a clear not-found message instead of an empty profile |

### US-005: Edit my own profile

**Priority:** medium

> As a signed-in user, I want to edit my display name and bio, so that my profile reflects how I want to present myself.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in and viewing my own profile | I update my display name and/or bio within the allowed length and save | the changes are saved and shown on my profile |
| AC-012 | I am editing my profile | I enter a bio longer than the allowed length | saving is rejected and I see the length limit |
| AC-013 | I am viewing another user's profile | the page loads | I am not offered any controls to edit that profile |

## EPIC-003: Create and Manage Text Posts

Signed-in users can create plain-text posts ('thoughts') up to roughly 500 characters, edit and delete their own posts, and no others. Posts are text only with no media uploads. Basic discovery handling is applied to links, @mentions and hashtags. Assumption: the character limit is taken as ~500 characters.

### US-006: Create a text post

**Priority:** critical

> As a signed-in user, I want to write and publish a short text post, so that I can share my thoughts publicly.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I am signed in and composing a post | I enter text within the ~500-character limit and publish | the post is created, is publicly visible, and appears at the top of my profile and the explore feed |
| AC-015 | I am composing a post | my text exceeds the ~500-character limit | publishing is prevented and I see how far over the limit I am |
| AC-016 | I am composing a post | the text is empty or only whitespace | publishing is prevented |
| AC-017 | I am composing a post | I attempt to attach an image, video, audio or other file | no media attachment option is available because posts are text only |

### US-007: Edit my own post

**Priority:** high

> As a signed-in user, I want to edit a post I created, so that I can fix mistakes after publishing.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I am signed in and viewing a post I authored | I edit its text within the ~500-character limit and save | the updated text is shown and the post is marked as edited |
| AC-019 | I am viewing a post authored by someone else | the post is displayed | no edit control is available to me |

### US-008: Delete my own post

**Priority:** high

> As a signed-in user, I want to delete a post I created, so that I can remove content I no longer want public.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I am signed in and viewing a post I authored | I delete it and confirm | the post is removed from my profile and all feeds |
| AC-021 | I am viewing a post authored by someone else | the post is displayed | no delete control is available to me |

### US-009: Links, mentions and hashtags for discovery

**Priority:** medium

> As a signed-in user, I want links, @mentions and #hashtags in my posts to be recognised, so that readers can navigate to referenced profiles, links and topics.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | a post contains a web URL | the post is displayed | the URL is shown as a clickable link that opens the target |
| AC-023 | a post contains an @mention of an existing username | the post is displayed | the mention is shown as a link to that user's profile |
| AC-024 | a post contains a #hashtag | I click the hashtag | I see a reverse-chronological list of public posts containing that hashtag |

## EPIC-004: Feeds and Post Display

Signed-in users see a following feed (posts from people they follow) and a public/explore feed (recent public posts), both reverse-chronological. Every post is displayed with its author, timestamp, text, like count and reply count.

### US-010: View the public/explore feed

**Priority:** high

> As a signed-in user, I want to see a feed of recent public posts from across the site, so that I can discover content and people.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | public posts exist on the site | I open the explore feed | I see public posts in reverse-chronological order, newest first |
| AC-026 | a post is removed or its author's account is deleted | I reload the explore feed | that post no longer appears |

### US-011: View my following feed

**Priority:** high

> As a signed-in user, I want to see a feed of posts only from people I follow, so that I can keep up with the accounts I care about.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I follow one or more users who have posted | I open my following feed | I see their posts in reverse-chronological order, newest first |
| AC-028 | I do not follow anyone yet | I open my following feed | I see an empty-state message encouraging me to follow people or visit the explore feed |

### US-012: Post display details

**Priority:** medium

> As a user viewing a feed or profile, I want each post to show its author, time, text, like count and reply count, so that I can understand and judge each post at a glance.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | a post is shown in any feed or on a profile | it is displayed | it shows the author's display name and username, the post timestamp, the post text, the current like count and the current reply count |
| AC-030 | a post has been edited since publishing | it is displayed | it is clearly marked as edited |

## EPIC-005: Follow, Like and Reply

Signed-in users can follow and unfollow other users, like and unlike posts, and reply to posts. Like and reply counts update accordingly and feed into post display.

### US-013: Follow and unfollow users

**Priority:** high

> As a signed-in user, I want to follow and unfollow other users, so that I control whose posts appear in my following feed.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | I am signed in and viewing another user's profile or post | I choose to follow them | they are added to the accounts I follow and their future posts appear in my following feed |
| AC-032 | I already follow a user | I choose to unfollow them | they are removed from the accounts I follow and their posts no longer appear in my following feed |
| AC-033 | I am viewing my own profile or post | it is displayed | no follow control is offered for myself |

### US-014: Like and unlike posts

**Priority:** medium

> As a signed-in user, I want to like a post and later remove my like, so that I can show appreciation for content.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I am signed in and viewing a post I have not liked | I like it | the post's like count increases by one and the post shows that I have liked it |
| AC-035 | I have already liked a post | I unlike it | my like is removed and the post's like count decreases by one |
| AC-036 | I like the same post more than once | I tap like again on an already-liked post | my like is not double-counted |

### US-015: Reply to posts

**Priority:** high

> As a signed-in user, I want to reply to a post with text, so that I can take part in conversations.

| ID | Given | When | Then |
|---|---|---|---|
| AC-037 | I am signed in and viewing a post | I write a reply within the ~500-character limit and submit it | my reply is saved, shown under the post, and the post's reply count increases by one |
| AC-038 | a post has replies | I open that post | I see its replies in reverse-chronological order with each reply's author and timestamp |
| AC-039 | I authored a reply | I delete it | the reply is removed and the parent post's reply count decreases by one |

## EPIC-006: Privacy Notice and Policy

To align with GDPR/CCPA-style expectations for a global audience, the site shows a cookie/consent notice to visitors and provides an accessible privacy policy page. Assumption: broader privacy rights such as full account deletion and data export are part of the wider product vision but are deferred beyond this Lightweight MVP scope.

### US-016: Cookie / consent notice

**Priority:** medium

> As a visitor, I want to be shown a cookie/consent notice, so that I am informed about data use and can record my choice.

| ID | Given | When | Then |
|---|---|---|---|
| AC-040 | I am a visitor who has not yet responded to the consent notice | I load any page of the site | a cookie/consent notice is shown with a link to the privacy policy and a way to accept or decline |
| AC-041 | I have already responded to the consent notice | I load another page in the same browser | the notice is not shown again |

### US-017: Privacy policy page

**Priority:** medium

> As a visitor or user, I want to read the site's privacy policy, so that I understand how my data is handled.

| ID | Given | When | Then |
|---|---|---|---|
| AC-042 | I am anywhere on the site | I follow the privacy policy link | I reach a readable privacy policy page describing what data is collected and how it is used |
<!-- sdlc:auto:end epics -->
