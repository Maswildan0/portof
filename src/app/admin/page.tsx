import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions, getAdminConfiguration } from "@/lib/auth";
import { getAdminStats } from "@/lib/admin-stats";
import { AdminConfigNotice } from "@/components/admin-config-notice";
import { AdminLayoutShell } from "@/components/admin-layout-shell";
import { AdminSignIn } from "@/components/admin-sign-in";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const configuration = getAdminConfiguration();
  if (!configuration.ready) return <AdminConfigNotice missing={configuration.missing} />;
  const session = await getServerSession(authOptions);
  if (!session?.user) return <AdminSignIn />;
  const stats = await getAdminStats();

  return <AdminLayoutShell currentPath="/admin"><header className="admin-header"><div><span className="mono">CMS / DASHBOARD</span><h1>Good morning, {session.user.name?.split(" ")[0] ?? "Admin"}.</h1><p>Keep the public portfolio current, evidenced, and intentional.</p></div><div className="admin-user"><span>{session.user.email}</span><span className="admin-avatar">{(session.user.name ?? "A").slice(0, 1)}</span></div></header><div className="admin-status-row"><article><span className="mono">PUBLISHED SECTIONS</span><strong>{stats.publishedSections}</strong><span>Visible section records.</span></article><article><span className="mono">DRAFT CHANGES</span><strong>{stats.draftCount}</strong><span>Awaiting review or publication.</span></article><article><span className="mono">PROJECT RECORDS</span><strong>{stats.projectCount}</strong><span>Projects in the CMS.</span></article><article><span className="mono">MEDIA ASSETS</span><strong>{stats.mediaCount}</strong><span>Cloudinary records linked.</span></article></div><section className="admin-panel"><div className="admin-panel-header"><div><span className="mono">PUBLICATION QUEUE</span><h2>Recent change</h2></div><Link className="admin-button admin-button-quiet" href={stats.lastChange ? `/admin/${stats.lastChange.resource}` : "/admin/editor"}>Review in editor</Link></div><div className="admin-empty">{stats.lastChange ? <><strong>{stats.lastChange.resource} was edited</strong><p>Last modified {stats.lastChange.updatedAt.toISOString()}</p></> : <><span className="admin-empty-mark">+</span><strong>No draft changes yet.</strong><p>Start from a website editor section.</p></>}</div></section><section className="admin-panel"><div className="admin-panel-header"><div><span className="mono">QUICK ACTIONS</span><h2>Edit the site</h2></div></div><div className="admin-quick-links"><Link href="/admin/profile">Hero &amp; Profile <span>↗</span></Link><Link href="/admin/projects">Projects <span>↗</span></Link><Link href="/admin/editor">Live Preview <span>↗</span></Link><Link href="/admin/media">Media Library <span>↗</span></Link></div></section></AdminLayoutShell>;
}
