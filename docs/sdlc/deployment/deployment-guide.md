# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Hosting | S3 + CloudFront | Static React 19 build (Vite) | CDN edge cached, global | dev |
| API Service | AWS App Runner (container) | FastAPI 0.115 on Uvicorn, Python 3.12 | Horizontal auto-scale on request concurrency | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance (dev), vertical; region chosen for GDPR/CCPA residency | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pec34931f2deb.d3j61xaup4zgrx.amplifyapp.com

**Backend URL:** https://44-227-174-246.sslip.io/apps/ec34931f2deb/

**Database:** PostgreSQL · app

**Version:** 9c614e1ab8a5

**Commit:** `9c614e1`

**Finished:** 2026-12-08
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_SPA_Hosting["SPA Hosting<br/>S3 + CloudFront"]
  n_API_Service["API Service<br/>AWS App Runner (container)"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_SPA_Hosting -->|"HTTPS"| n_API_Service
  n_API_Service -->|"TLS (PostgreSQL wire protocol)"| n_Database
```
<!-- sdlc:auto:end topology -->
