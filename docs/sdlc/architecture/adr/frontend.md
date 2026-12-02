<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Builds the live, component-driven feed, profiles and composer as a Vite-built SPA served from CloudFront; stores the opaque session token and sends it as a Bearer header, and reads the API base URL from VITE_API_BASE_URL.

## Consequences

A SPA needs client-side routing and its own auth token handling (no shared-origin cookies); first paint ships more JS than a server-rendered page, mitigated by CDN caching.
<!-- sdlc:auto:end adr -->