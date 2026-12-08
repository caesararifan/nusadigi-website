# NusaDigi

Portal Technology & Digital Engineering NusaQu — frontend prototype for review. The public branding website and internal Service Desk are separate views within this Next.js project.

## Local development

```cmd
npm ci
npm run dev
```

Open http://localhost:3000/ or http://localhost:3000/service-desk/login. If a Next.js dev server is already running for this project, reuse it rather than launching another instance.

```cmd
npm run lint
npx tsc --noEmit --pretty false
npm run build
```

## Review accounts (demo only)

| Role | Username | Password |
|---|---|---|
| Super Admin | superadmin | demo-004 |
| IT Manager | manager | demo-005 |
| IT Support | support | demo-006 |
| Engineer | engineer | demo-003 |
| Karyawan | karyawan | demo-001 |
| Mitra (optional account) | mitra | demo-002 |
| Karyawan kedua | karyawan2 | demo-007 |
| Engineer kedua | engineer2 | demo-008 |

Never use real credentials, recipient numbers, employee data or confidential attachments here. No real WhatsApp messages are sent.

## Frontend structure

- `app/page.tsx`, `globals.css`: public website.
- `app/theme.tsx`, `layout.tsx`: shared appearance preference (light/dark/system).
- `app/service-desk/service-desk.tsx`: composition and rendering of permitted views.
- `workspace-shell.tsx`, `workspace-ui.tsx`, `form-ui.tsx`: shared layout and UI primitives.
- `workspace-navigation.ts`: internal navigation and hash state.
- `report-form.tsx`, `ticket-tracker.tsx`, `kanban-board.tsx`, `maintenance-center.tsx`: service operations.
- `dashboard.tsx`, `projects-center.tsx`, `documentation-center.tsx`, `notification-center.tsx`: operational views.
- `communication-center.tsx`, `communication-model.ts`: contact management, CSV import, templates and simulated campaigns.
- `access-management.tsx`, `rbac.ts`: simulated account and permission management.
- `model.ts`, `workspace-model.ts`: domain types and demo fixtures.
- `demo-session.ts`: browser-only demo persistence and authentication.
- `use-workspace-controller.ts`: demo application actions and authorization checks. This is the main replacement boundary for a real API client.

## Before production

This is not a secure authentication or authorization implementation. The sessionStorage data, passwords, audit logs and permissions are inspectable and modifiable by the browser user. The 403 view is not an HTTP authorization decision. The theme preference uses localStorage, independent of the demo session. Do not deploy the prototype as a live operational service.

Backend implementation should use server-side authorization for every resource and mutation, server-generated IDs, proper sessions, durable database records, validated uploads, audit logs, and explicit contact consent. Use API requests rather than directly sharing the ERP database. The WhatsApp provider, approved templates, opt-in evidence, queue, idempotency and delivery webhooks are not implemented.

### Backend integration sequence (proposed)

1. Authentication, account identity, roles/permissions and resource ownership.
2. Tickets, assignment, status transitions, comments, attachments and activity.
3. Maintenance and publishing workflow.
4. Contacts, consent, CSV import and campaigns; server-side audience revalidation.
5. Message templates, queued WhatsApp delivery and delivery history.
6. Projects, documentation, audit and integration settings.
7. Replace demo store/actions with real API clients, including pending/error/retry states; remove demo credentials and fixtures from production.

No backend, database or production deployment is included in this frontend checkpoint. The unauthenticated external partner reporting and verified tracking flow remains a future feature.
