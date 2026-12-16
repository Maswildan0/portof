"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminSignOut } from "@/components/admin-sign-out";

export const adminNavigation = [
  { heading: "General", items: [{ label: "Overview", href: "/admin" }, { label: "Profile & Hero", href: "/admin/profile" }, { label: "Navigation", href: "/admin/navigation" }, { label: "Contact & Social Links", href: "/admin/contact" }] },
  { heading: "Portfolio content", items: [{ label: "Technologies & Skills", href: "/admin/technologies" }, { label: "Academic Background", href: "/admin/education" }, { label: "Professional Experience", href: "/admin/experience" }, { label: "Projects", href: "/admin/projects" }, { label: "Project Lab", href: "/admin/lab" }, { label: "Research & Publications", href: "/admin/research" }, { label: "Organizations & Leadership", href: "/admin/organizations" }, { label: "Achievements", href: "/admin/achievements" }, { label: "Certifications", href: "/admin/certifications" }, { label: "Professional Gallery", href: "/admin/gallery" }, { label: "Expertise & Toolbox", href: "/admin/expertise" }] },
  { heading: "Integrations", items: [{ label: "GitHub Integration", href: "/admin/github" }, { label: "Approved Repositories", href: "/admin/repositories" }, { label: "Project Changelog", href: "/admin/changelog" }] },
  { heading: "Website management", items: [{ label: "Media Library", href: "/admin/media" }, { label: "Section Management", href: "/admin/sections" }, { label: "Website Settings", href: "/admin/settings" }] },
];

export function AdminLayoutShell({ children, currentPath }: { children: React.ReactNode; currentPath: string }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = () => setDrawerOpen(false);
  return <main className="admin-shell"><button className="admin-mobile-toggle" type="button" aria-expanded={drawerOpen} aria-controls="admin-sidebar" onClick={() => setDrawerOpen((open) => !open)}>{drawerOpen ? "Close menu" : "Menu"}</button>{drawerOpen ? <button className="admin-drawer-backdrop" type="button" aria-label="Close admin navigation" onClick={closeDrawer} /> : null}<aside id="admin-sidebar" className={`admin-sidebar ${drawerOpen ? "is-open" : ""}`}><Link className="brand" href="/" onClick={closeDrawer}>wildan<span>.</span></Link><span className="admin-label">Personal portfolio CMS</span><nav aria-label="Admin navigation">{adminNavigation.map((group) => <div className="admin-nav-group" key={group.heading}><span className="admin-nav-heading">{group.heading}</span>{group.items.map((item) => <Link className={currentPath === item.href ? "is-current" : ""} href={item.href} key={item.href} onClick={closeDrawer}>{item.label}</Link>)}</div>)}</nav><div className="admin-sidebar-footer"><Link className="admin-back" href="/" onClick={closeDrawer}>View public site <span>↗</span></Link><AdminSignOut /></div></aside><section className="admin-main">{children}</section></main>;
}
