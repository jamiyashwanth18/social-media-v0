<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Stores the relational data (users, posts, likes, replies, follows, hashtag index) and computes counts and reverse-chronological feeds with joins; unique constraints enforce one-like-per-user and no duplicate follow. Hashtag discovery is served by the post_hashtags table, so no separate search service is needed.

## Consequences

Count-by-join is simple and always correct but costs more per feed read at very high scale; indexed foreign keys and created_at keep it fast for the MVP.
<!-- sdlc:auto:end adr -->