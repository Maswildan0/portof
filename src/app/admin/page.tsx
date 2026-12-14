import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions, getAdminConfiguration } from "@/lib/auth";
import { AdminSignIn } from "@/components/admin-sign-in";
import { AdminConfigNotice } from "@/components/admin-config-notice";
import { AdminWorkbench } from "@/components/admin-workbench";
export const dynamic = "force-dynamic";

const modules = [
  ["Overview", "Overview"],
  ["Profile", "Profile"],
  ["Education", "Education"],
  ["Experience", "Experience"],
  ["Projects", "Projects"],
  ["Project Lab", "Lab"],
  ["GitHub Integration", "GitHub"],
  ["Changelog", "Changelog"],
  ["Research", "Research"],
  ["Organizations", "Org"],
  ["Achievements", "Awards"],
  ["Certifications", "Certs"],
  ["Gallery", "Gallery"],
  ["Expertise", "Expertise"],
  ["Technologies", "Tech"],
  ["Media Library", "Media"],
  ["Section Management", "Sections"],
  ["Website Settings", "Settings"],
];

export default async function AdminPage() {
  const configuration = getAdminConfiguration();
  if (!configuration.ready) return <AdminConfigNotice missing={configuration.missing} />;
  const session = await getServerSession(authOptions);
  if (!session?.user) return <AdminSignIn />;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="brand" href="/">wildan<span>.</span></Link>
        <span className="admin-label">Content management</span>
        <nav aria-label="Admin modules">
          {modules.map(([label, short], index) => <a className={index === 0 ? "is-current" : ""} href={`#${short.toLowerCase().replaceAll(" ", "-")}`} key={label}><span>{String(index + 1).padStart(2, "0")}</span>{label}</a>)}
        </nav>
        <Link className="admin-back" href="/">View public site <span>↗</span></Link>
      </aside>
      <section className="admin-main">
        <header className="admin-header"><div><span className="mono">ADMIN / OVERVIEW</span><h1>Good morning, {session.user.name?.split(" ")[0] ?? "Wildan"}.</h1><p>Review your public portfolio and keep its evidence current.</p></div><div className="admin-user"><span>{session.user.email}</span><span className="admin-avatar">{(session.user.name ?? "W").slice(0, 1)}</span></div></header>
        <div className="admin-status-row"><article><span className="mono">PUBLISHED SECTIONS</span><strong>0 / 16</strong><span>Content becomes visible only after approval.</span></article><article><span className="mono">GITHUB SYNC</span><strong>Not configured</strong><span>Connect an approved account to begin.</span></article><article><span className="mono">MEDIA LIBRARY</span><strong>Empty</strong><span>Verified assets will appear here.</span></article></div>
        <AdminWorkbench />
        <section className="admin-panel"><div className="admin-panel-header"><div><span className="mono">PUBLICATION QUEUE</span><h2>Needs review</h2></div><span className="admin-button admin-button-disabled">Add content from a module</span></div><div className="admin-empty"><span className="admin-empty-mark">+</span><strong>Your publication queue is clear.</strong><p>Drafts, approvals, and validation warnings will be collected here.</p></div></section>
        <section className="admin-panel"><div className="admin-panel-header"><div><span className="mono">SECTION MANAGEMENT</span><h2>Public page order</h2></div><span className="admin-button admin-button-quiet admin-button-disabled">Section API ready</span></div><div className="admin-section-list">{["Navigation", "Hero & Profile", "Technology", "Academic Background", "Professional Journey", "Featured Projects", "Development Activity", "Project Lab"].map((section, index) => <div key={section}><span className="mono">{String(index + 1).padStart(2, "0")}</span><strong>{section}</strong><span className="admin-draft">Draft</span><span className="admin-drag">⋮⋮</span></div>)}</div></section>
      </section>
    </main>
  );
}
