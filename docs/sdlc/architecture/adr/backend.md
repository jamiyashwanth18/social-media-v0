<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Django REST Framework
- Express

## Decision Outcome

Chosen option: FastAPI 0.115, because Implements the JSON endpoints for posts, feeds, follows, likes and replies with Pydantic validation for the 500-char limit and required fields, and serves the many concurrent feed readers efficiently via async Uvicorn.

## Consequences

Session, password hashing and mention/hashtag parsing are assembled from libraries/stdlib rather than a batteries-included framework, trading a little setup for a lean, fast service.
<!-- sdlc:auto:end adr -->