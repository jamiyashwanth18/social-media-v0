# Runbook

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start health -->
- Backend: `https://44-227-174-246.sslip.io/apps/ec34931f2deb/health`
- Frontend: https://pec34931f2deb.d3j61xaup4zgrx.amplifyapp.com
<!-- sdlc:auto:end health -->

<!-- sdlc:auto:start deploy -->
Push to `main` to run `.github/workflows/deploy.yml`, or start a deployment from the platform's Deployment tab.
<!-- sdlc:auto:end deploy -->

<!-- sdlc:auto:start rollback -->
Redeploy the last good version from the platform's Deployment tab, or revert the offending commit on `main` — the workflow redeploys.

**Last live version:** 2dbf9cda50f7 (`2dbf9cd`)
<!-- sdlc:auto:end rollback -->

<!-- sdlc:auto:start recent-failures -->
| Date | Version | Summary |
|---|---|---|
| 2026-12-02 | d9d1bb4226a4 | No GitHub Actions run ever started for this deployment, even after the deploy workflow was republished. Check that .github/workflows/deploy.yml exists on the default branch and that Actions is enabled for this repository. |
<!-- sdlc:auto:end recent-failures -->

## Contacts and escalation

_Add on-call contacts here — this section is never overwritten._
