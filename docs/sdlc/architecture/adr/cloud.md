<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-02

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Google Cloud
- Azure

## Decision Outcome

Chosen option: AWS, because RDS PostgreSQL in a chosen region meets GDPR/CCPA data-residency, CloudFront serves the responsive SPA globally with low latency, and App Runner runs the API container with auto-scaling for public-feed read load.

## Consequences

Managed services simplify operations but add provider lock-in; a single-region dev database trades geo-redundancy for residency clarity and lower cost.
<!-- sdlc:auto:end adr -->