"use client";
import Image from "next/image";
import Link from "next/link";
import { ThemeControl } from "../theme";
import { formatSchedule } from "./model";
import { Dashboard } from "./dashboard";
import { Tracker } from "./ticket-tracker";
import { ReportForm } from "./report-form";
import { Kanban } from "./kanban-board";
import { MaintenanceCenter, PublicMaintenance } from "./maintenance-center";
import { ProjectsCenter } from "./projects-center";
import { DocsCenter } from "./documentation-center";
import { Notices } from "./notification-center";
import {
  AdminCenter,
  AuditCenter,
  IntegrationCenter,
} from "./access-management";
import { DemoLogin, AccessDenied } from "./demo-login";
import { WorkspaceShell } from "./workspace-shell";
import {
  ContactsCenter,
  TemplatesCenter,
  BlastCenter,
} from "./communication-center";
import { menu, go } from "./workspace-navigation";
import { useWorkspaceController } from "./use-workspace-controller";

export default function ServiceDesk() {
  const {
    session,
    matrix,
    role,
    accountId,
    account,
    authMessage,
    denied,
    setDenied,
    view,
    requested,
    can,
    canOpen,
    staff,
    engineers,
    own,
    board,
    isMaintStaff,
    visibleMenu,
    published,
    publicMaintenance,
    dashboardTickets,
    dashboardActivity,
    maintenance,
    projects,
    documents,
    users,
    activity,
    notices,
    integration,
    contacts,
    templates,
    campaigns,
    login,
    logout,
    chooseRole,
    addTicket,
    allowedTicket,
    update,
    assign,
    reply,
    closeOwn,
    addMaintenance,
    updateMaintenance,
    saveContact,
    addContacts,
    saveTemplate,
    selectTargets,
    transitionBlast,
    canEditProject,
    saveProject,
    saveDocument,
    authorize,
    saveUser,
    savePermissions,
    saveIntegration,
    reset,
  } = useWorkspaceController();
  if (!account)
    return (
      <div className="sd-page">
        <header className="sd-header">
          <div className="container sd-header-inner">
            <Link href="/" aria-label="Beranda NusaDigi">
              <Image
                src="/images/nusadigi-brand.svg"
                alt="NusaDigi"
                width={350}
                height={104}
                className="brand-logo brand-theme-light"
              />
              <Image
                src="/images/nusadigi-brand-light.svg"
                alt=""
                width={350}
                height={104}
                className="brand-logo brand-theme-dark"
              />
            </Link>
            <div className="sd-header-account">
              <ThemeControl />
              <Link href="/" className="sd-home">
                Beranda
              </Link>
            </div>
          </div>
        </header>
        <DemoLogin
          users={users}
          onLogin={login}
          message={
            authMessage ||
            (session
              ? "Akun atau role sesi ini tidak lagi aktif. Silakan masuk kembali."
              : undefined)
          }
        />
        <footer className="sd-footer">
          <div className="container">
            NusaDigi · Technology &amp; Digital Engineering
          </div>
        </footer>
      </div>
    );
  return (
    <WorkspaceShell
      account={account}
      role={role}
      menu={visibleMenu}
      view={view}
      permissions={matrix[role].length}
      onLogout={logout}
      onRole={chooseRole}
      notice={
        <>
          {denied && (
            <div className="sd-demo-note" role="alert">
              {denied}{" "}
              <button className="sd-secondary" onClick={() => setDenied("")}>
                Tutup
              </button>
            </div>
          )}
          {can("maintenance:read") && published.length > 0 && (
            <div className="sd-ticker sd-global-ticker" aria-live="polite">
              <strong>Pengumuman maintenance · Demo</strong>
              {published.map((m) => (
                <p key={m.id}>
                  {m.system} · {m.title} · {formatSchedule(m.start)} ·{" "}
                  {m.status}
                </p>
              ))}
            </div>
          )}
        </>
      }
    >
      <div key={accountId + "-" + role + "-" + view}>
        {view === "forbidden" && (
          <AccessDenied
            role={role}
            unknown={!menu.some((m) => m.id === requested)}
            onBack={() => go("ringkasan")}
          />
        )}
        {view === "ringkasan" && (
          <Dashboard
            role={role}
            staff={staff}
            canApproveMaintenance={can("maintenance:approve")}
            pendingBlasts={can("blast:approve") ? campaigns.filter((c) => c.state === "Menunggu persetujuan").length : undefined}
            tickets={dashboardTickets}
            maintenance={isMaintStaff ? maintenance : publicMaintenance}
            projects={canOpen("proyek") ? projects : []}
            documents={canOpen("dokumentasi") ? documents : []}
            activity={dashboardActivity}
            onView={go}
            canCreate={can("ticket:create")}
            canOpen={canOpen}
          />
        )}
        {view === "lapor" && (
          <ReportForm onCreate={addTicket} role={role} account={account} />
        )}
        {view === "tiket" && (
          <Tracker
            tickets={own}
            activity={activity}
            onReply={reply}
            onClose={closeOwn}
            canReply={can("ticket:reply")}
            canClose={can("ticket:close:own")}
          />
        )}
        {view === "kanban" && (
          <Kanban
            tickets={board}
            onUpdate={update}
            activity={activity}
            onReply={reply}
            canAssign={can("ticket:assign")}
            canPriority={can("ticket:priority")}
            canReply={can("ticket:reply")}
            allowed={allowedTicket}
            engineers={engineers}
            onAssign={assign}
          />
        )}
        {view === "maintenance" &&
          (isMaintStaff ? (
            <MaintenanceCenter
              items={maintenance}
              onCreate={addMaintenance}
              onUpdate={updateMaintenance}
              canCreate={can("maintenance:create")}
              canUpdate={can("maintenance:update")}
              canApprove={can("maintenance:approve")}
            />
          ) : (
            <PublicMaintenance items={publicMaintenance} />
          ))}
        {view === "dokumentasi" && (
          <DocsCenter
            documents={documents}
            projects={projects}
            canWrite={can("documentation:write")}
            canPublish={can("documentation:publish")}
            canReadInternal={can("documentation:read:internal")}
            canReadPublic={can("documentation:read")}
            onSave={saveDocument}
          />
        )}
        {view === "proyek" && (
          <ProjectsCenter
            projects={projects}
            canCreate={can("project:manage:all")}
            canEdit={canEditProject}
            engineers={engineers}
            onSave={saveProject}
          />
        )}
        {view === "notifikasi" && (
          <>
            <p className="sd-demo-note">
              {integration.enabled
                ? "Simulasi otorisasi aktif."
                : "Simulasi otorisasi belum diaktifkan di menu Integrasi."}
            </p>
            <Notices
              notices={notices}
              canAuthorize={
                can("notification:authorize") && integration.enabled
              }
              onAuthorize={authorize}
            />
          </>
        )}
        {view === "admin" && (
          <AdminCenter
            users={users}
            matrix={matrix}
            canUsers={can("user:manage")}
            canRoles={can("role:manage")}
            onSave={saveUser}
            onPermissions={savePermissions}
            onReset={reset}
          />
        )}
        {view === "kontak" && (
          <ContactsCenter
            contacts={contacts}
            canWrite={can("contact:manage")}
            onSave={saveContact}
            onImport={addContacts}
          />
        )}
        {view === "template" && (
          <TemplatesCenter
            templates={templates}
            canWrite={can("template:manage")}
            onSave={saveTemplate}
          />
        )}
        {view === "blast" && (
          <BlastCenter
            campaigns={campaigns}
            maintenance={maintenance}
            contacts={contacts}
            canPrepare={can("blast:prepare")}
            canApprove={can("blast:approve")}
            canDispatch={can("blast:dispatch")}
            enabled={integration.enabled}
            onSelect={selectTargets}
            onTransition={transitionBlast}
          />
        )}
        {view === "integrasi" && (
          <IntegrationCenter settings={integration} onSave={saveIntegration} />
        )}
        {view === "audit" && <AuditCenter activity={activity} />}
      </div>
    </WorkspaceShell>
  );
}
