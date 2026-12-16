import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions, getAdminConfiguration } from "@/lib/auth";
import { AdminConfigNotice } from "@/components/admin-config-notice";
import { AdminLayoutShell } from "@/components/admin-layout-shell";
import { AdminSignIn } from "@/components/admin-sign-in";
import { AdminWorkbench } from "@/components/admin-workbench";

const resourceBySection: Record<string, string> = {
  navigation: "sections",
  profile: "profile",
  contact: "profile",
  appearance: "settings",
  sections: "sections",
  education: "education",
  experience: "experience",
  projects: "projects",
  lab: "lab",
  research: "research",
  organizations: "organizations",
  achievements: "achievements",
  certifications: "certifications",
  gallery: "gallery",
  expertise: "expertise",
  technologies: "technologies",
  github: "github",
  repositories: "repositories",
  changelog: "changelog",
  media: "media",
  settings: "settings",
};
 
const pageTitles: Record<string, string> = {
  navigation: "Navigation",
  profile: "Hero & Profile",
  contact: "Contact & Social Links",
  appearance: "Appearance",
  sections: "Section Management",
  education: "Academic Background",
  experience: "Professional Experience",
  projects: "Projects",
  lab: "Project Lab",
  research: "Research & Publications",
  organizations: "Organizations & Leadership",
  achievements: "Achievements & Recognition",
  certifications: "Certifications",
  gallery: "Professional Gallery",
  expertise: "Expertise & Toolbox",
  technologies: "Technologies & Skills",
  github: "GitHub Integration",
  repositories: "Approved GitHub Repositories",
  changelog: "Project Changelog",
  media: "Media Library",
  settings: "Website Settings",
};


export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const resource = resourceBySection[section];
  if (!resource) notFound();
  const configuration = getAdminConfiguration();
  if (!configuration.ready) return <AdminConfigNotice missing={configuration.missing} />;
  const session = await getServerSession(authOptions);
  if (!session?.user) return <AdminSignIn />;
  return <AdminLayoutShell currentPath={`/admin/${section}`}><header className="admin-header"><div><span className="mono">CMS / {section.toUpperCase()}</span><h1>{pageTitles[section]}</h1><p>Edit published content without touching source code.</p></div><div className="admin-user"><span>{session.user.email}</span><span className="admin-avatar">{(session.user.name ?? "W").slice(0, 1)}</span></div></header><AdminWorkbench initialResource={resource} showModuleNav={false} /></AdminLayoutShell>;
}
