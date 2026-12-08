# NusaDigi Engineering Backlog

Baseline: 8 December 2026. This is the initial Kanban backlog, not a list of created GitHub issues. ND identifiers are planning IDs. A completed prototype does not imply production readiness.

## Done

| ID | Task | Completion evidence |
| --- | --- | --- |
| ND-001 | Project initialization | Monorepo, NestJS, Next.js and PostgreSQL Docker baseline (2232f00). |
| ND-002 | Company profile redesign | Company profile and visual identity changes (12bc310). |
| ND-003 | Service desk frontend prototype | Four-role frontend workspace and mock workflows (12bc310); real authentication and API integration are separate. |
| ND-004 | Database architecture and migration | 28 Prisma models and initial SQL migration (99a7384); migration reported applied locally. |
| ND-005 | Initial database seeding | Permission, role, master data and administrator seeders (99a7384); local seeding reported successful. |

## In Review

| ID | Task | Acceptance criteria |
| --- | --- | --- |
| ND-006 | Frontend workflow validation | Verify all role routes, responsive layouts and remaining CRUD flows; document manual results. |
| ND-007 | Database integrity verification | Verify CHECK constraints, unique indexes, foreign keys and seed idempotency without resetting the database. |

## In Progress

| ID | Task | Acceptance criteria |
| --- | --- | --- |
| ND-008 | Core backend infrastructure | Verify success/error envelopes, request IDs and HTTP logs; complete Swagger and rate limiting. |

## Ready

| ID | Task | Acceptance criteria |
| --- | --- | --- |
| ND-009 | Swagger API documentation | Document REST contracts and restrict access appropriately in production. |
| ND-010 | API rate limiting | Verify request limits, HTTP 429 and reverse proxy configuration. |
| ND-011 | Authentication module | Verify login, logout, session revocation, refresh rotation and inactive accounts manually. |
| ND-012 | Authorization and RBAC | Enforce permissions server-side, resource ownership and administrator safeguards; verify all four roles. |
| ND-013 | Master data and service desk API | Provide paginated master data, tickets, assignments, replies, status history and protected attachments; validate lifecycle and transactions. |

## Backlog

| ID | Task | Acceptance criteria |
| --- | --- | --- |
| ND-014 | Maintenance management | Verify scheduling, approval/rejection and lifecycle authorization. |
| ND-015 | Project management | Validate progress, updates, ownership and access. |
| ND-016 | Knowledge base and documentation | Verify draft, publication, versioning and internal visibility. |
| ND-017 | Communication center | Verify contacts, consent, templates, simulated campaigns, approval, idempotency and delivery status. |
| ND-018 | Audit log | Record authorized actions and redact secrets; restrict audit access. |
| ND-019 | Frontend API integration | Replace mock data and sessions; manually validate web workflows for all roles. |
| ND-020 | Production deployment | Configure Docker, GHCR, CI/CD, staging, backup/rollback, secret rotation and branch safeguards before production. |
| ND-021 | Mobile and PWA | Evaluate PWA first; reuse the API for mobile if justified. |

## Branch workflow

- feature/* -> dev: day-to-day development.
- dev -> staging: integration and release verification.
- staging -> main: production-ready changes.
- Keep secrets out of commits. Do not treat successful typecheck as a production readiness certification.

GitHub Project target: NusaDigi - Engineering Development. Columns: Backlog, Ready, In Progress, In Review, Done.
