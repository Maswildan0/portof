"use client";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Code2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  GraduationCap,
  Layers3,
  Network,
  Mail,
  Menu,
  MonitorCog,
  PanelTop,
  Pause,
  Play,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { siDjango, siGit, siGithub, siJavascript, siNeon, siNumpy, siPandas, siPostgresql, siPython, siScikitlearn, siSqlite, siVercel } from "simple-icons";
import type { PublicPortfolio } from "@/lib/public-portfolio";

type Project = {
  title: string;
  eyebrow: string;
  description: string;
  stack: string[];
  status: string;
  accent: string;
  detail: string;
};
type ContributionDay = { date: string; count: number; level: string };
type GithubActivity = { configured: boolean; total?: number; days?: ContributionDay[]; error?: string };
type ChangelogActivity = { configured: boolean; entries: { sha: string; title: string; category: string; url: string; date: string | null }[]; error?: string };

const navItems = [
  { label: "About", key: "about", href: "#about" },
  { label: "Work", key: "work", href: "#work" },
  { label: "Activity", key: "activity", href: "#activity" },
];

const moreItems = [
  { label: "Research", key: "research" },
  { label: "Organizations", key: "organizations" },
  { label: "Achievements", key: "achievements" },
  { label: "Certifications", key: "certifications" },
  { label: "Gallery", key: "gallery" },
  { label: "Toolbox", key: "toolbox" },
];

const technologyIcons = { Python: siPython, Django: siDjango, JavaScript: siJavascript, PostgreSQL: siPostgresql, SQLite: siSqlite, Git: siGit, GitHub: siGithub, Neon: siNeon, Vercel: siVercel, Pandas: siPandas, NumPy: siNumpy, "Scikit-learn": siScikitlearn };

function TechnologyLogo({ name, iconSlug, logoUrl }: { name: string; iconSlug?: string | null; logoUrl?: string | null }) {
  if (logoUrl) return <img className="logo-svg" src={logoUrl} alt="" width={24} height={24} />;
  if (iconSlug) return <img className="logo-svg" src={`https://cdn.simpleicons.org/${encodeURIComponent(iconSlug)}`} alt="" width={24} height={24} />;
  const icon = technologyIcons[name as keyof typeof technologyIcons];
  if (!icon) return <span className="logo-fallback">{name}</span>;
  return <><svg className="logo-svg" viewBox="0 0 24 24" aria-hidden="true" style={{ color: `#${icon.hex}` }}><path d={icon.path} /></svg><span className="sr-only">{name}</span></>;
}


function SectionHeading({ number, title, intro }: { number: string; title: string; intro?: string }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div>
        <h2>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </div>
    </div>
  );
}

function StatusDot({ color = "green" }: { color?: string }) {
  return <span className={`status-dot status-dot-${color}`} aria-hidden="true" />;
}

export default function Home({ portfolio }: { portfolio: PublicPortfolio | null }) {
  const [activeSection, setActiveSection] = useState("about");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedGallery, setSelectedGallery] = useState<{ label: string; title: string; meta: string; tone: string; mediaUrl: string | null } | null>(null);
  const [labIndex, setLabIndex] = useState(0);
  const [expandedExperience, setExpandedExperience] = useState(false);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const [publicationExpanded, setPublicationExpanded] = useState(false);
  const [githubActivity, setGithubActivity] = useState<GithubActivity>({ configured: false });
  const profile = portfolio?.profile;
  const additionalSocialLinks = (Array.isArray(profile?.customSocialLinks) ? profile.customSocialLinks : []).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const link = item as { label?: unknown; url?: unknown };
    return typeof link.label === "string" && typeof link.url === "string" ? [{ label: link.label, url: link.url }] : [];
  });
  const themeStyle = portfolio?.settings ? { "--accent": portfolio.settings.accentColor, "--bg": portfolio.settings.backgroundColor, "--surface": portfolio.settings.surfaceColor, "--text": portfolio.settings.textColor, "--text-soft": portfolio.settings.mutedColor, "--section-space": `${portfolio.settings.sectionSpacing}px` } as CSSProperties : undefined;
  const [changelogActivity, setChangelogActivity] = useState<ChangelogActivity>({ configured: false, entries: [] });
  const sectionEnabled = (key: string) => portfolio === null || portfolio.sections.length === 0 || portfolio.sections.some((section) => section.key === key && section.enabled);
  const sectionNavVisible = (key: string) => portfolio === null || portfolio.sections.length === 0 || portfolio.sections.some((section) => section.key === key && section.enabled && section.navVisible);
  const sectionCopy = (key: string, fallbackTitle: string, fallbackIntro?: string) => {
    const section = portfolio?.sections.find((item) => item.key === key);
    return { title: section?.title ?? fallbackTitle, intro: section?.description ?? fallbackIntro };
  };
  const sectionHasContent = (key: string) => {
    if (!portfolio) return true;
    const contentByKey: Record<string, boolean> = {
      about: Boolean(profile),
      technologies: portfolio.technologies.length > 0,
      academic: portfolio.education.length > 0,
      experience: portfolio.experience.length > 0,
      work: portfolio.projects.length > 0,
      activity: portfolio.changelog.length > 0,
      lab: portfolio.projectLab.length > 0,
      research: portfolio.publications.length > 0,
      organizations: portfolio.organizations.length > 0,
      achievements: portfolio.achievements.length > 0,
      certifications: portfolio.certifications.length > 0,
      gallery: portfolio.gallery.length > 0,
      toolbox: portfolio.expertise.length > 0,
      contact: Boolean(profile?.email || profile?.cvUrl || profile?.githubUrl || profile?.linkedinUrl || profile?.customSocialLinks),
    };
    return contentByKey[key] ?? true;
  };
  const displayTechnologies = portfolio?.technologies ?? [];
  const displayProjects: Project[] = portfolio ? portfolio.projects.map((project, index) => ({ title: project.title, eyebrow: project.category ?? "Selected work", description: project.description, stack: project.stack, status: project.status.replaceAll("_", " "), accent: index === 0 ? "steel" : ["green", "silver", "amber"][index - 1] ?? "steel", detail: project.overview ?? project.description })) : [];
  const flagshipProject = displayProjects[0];
  const supportingProjects = displayProjects.slice(1);
  const displayExpertise = portfolio ? portfolio.expertise.map((group, index) => ({ title: group.title, icon: [BriefcaseBusiness, Code2, Layers3, MonitorCog][index % 4], description: group.description ?? "", items: group.competencies })) : [];
  const displayGallery = portfolio ? portfolio.gallery.map((item, index) => ({ label: item.category ?? "Gallery", title: item.title, meta: item.eventDate?.toISOString().slice(0, 10) ?? "", tone: ["gallery-slate", "gallery-blue", "gallery-amber", "gallery-green"][index % 4], mediaUrl: item.mediaAsset.secureUrl, altText: item.altText || item.title })) : [];
  const academic = portfolio?.education[0];
  const currentExperience = portfolio?.experience[0];
  const previousExperience = portfolio?.experience[1];
  const labExperiments = portfolio ? portfolio.projectLab.map((item) => ({ title: item.title, description: item.description, stack: item.technology ?? "Experiment", status: item.status.replaceAll("_", " ") })) : [];
  const changelogEntries = portfolio?.changelog.length ? portfolio.changelog.map((entry) => ({ sha: entry.commitSha, title: entry.publicTitle ?? entry.commitTitle, category: entry.category ?? "Update", url: entry.commitUrl ?? "#", date: entry.committedAt.toISOString() })) : changelogActivity.entries;
  const personJsonLd = profile ? { "@context": "https://schema.org", "@type": "Person", name: profile.fullName, jobTitle: profile.tagline, description: profile.professionalDescription ?? profile.description } : null;
  const customSections = portfolio?.sections.filter((section) => !["about", "technologies", "academic", "experience", "work", "activity", "lab", "research", "organizations", "achievements", "certifications", "gallery", "toolbox", "contact"].includes(section.key) && section.custom).map((section) => {
    const contentJson = section.custom?.contentJson as { text?: unknown } | undefined;
    return { ...section, content: typeof contentJson?.text === "string" ? contentJson.text : "" };
  }).filter((section) => section.content);
  useEffect(() => {
    const sections = ["about", "academic", "experience", "work", "activity", "lab", "research", "organizations", "achievements", "certifications", "gallery", "toolbox", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-18% 0px -65%", threshold: [0.1, 0.3, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const content = document.getElementById("main-content");
    if (content) { content.style.display = "flex"; content.style.flexDirection = "column"; }
    const sections = ["academic", "experience", "work", "activity", "lab", "research", "organizations", "achievements", "certifications", "gallery", "toolbox", "contact"];
    const orderByKey = new Map((portfolio?.sections ?? []).map((section) => [section.key, section.displayOrder + 2]));
    sections.forEach((key) => {
      const element = document.getElementById(key);
      if (element) { element.hidden = !sectionEnabled(key); element.style.order = String(orderByKey.get(key) ?? 99); }
    });
    const logoStrip = document.querySelector(".logo-strip");
    if (logoStrip instanceof HTMLElement) logoStrip.style.order = String(orderByKey.get("technologies") ?? 1);
  }, [portfolio]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
        setSelectedGallery(null);
        setMoreOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setCurrentYear(new Date().getFullYear()));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch("/api/github/contributions", { signal: controller.signal }).then((response) => response.json() as Promise<GithubActivity>),
      fetch("/api/github/changelog", { signal: controller.signal }).then((response) => response.json() as Promise<ChangelogActivity>),
    ]).then(([contributions, changelog]) => {
      setGithubActivity(contributions);
      setChangelogActivity(changelog);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setGithubActivity({ configured: false, error: "GitHub activity is unavailable." });
        setChangelogActivity({ configured: false, entries: [], error: "Changelog is unavailable." });
      }
    });
    return () => controller.abort();
  }, []);
  const activeLab = labExperiments.length ? labExperiments[labIndex % labExperiments.length] : null;

  const goTo = (href: string) => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="site-shell" style={themeStyle}>
      {personJsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} /> : null}
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="brand" href="#about" aria-label={`${profile?.brandName ?? "Portfolio"} home`} onClick={() => goTo("#about")}>
            {profile?.brandName ?? ""}
          </a>
          <nav className={`primary-nav ${mobileMenuOpen ? "is-open" : ""}`} aria-label="Primary navigation">
            {navItems.filter((item) => sectionEnabled(item.key) && sectionNavVisible(item.key) && sectionHasContent(item.key)).map((item) => (
              <a className={activeSection === item.key ? "is-active" : ""} href={item.href} key={item.href} onClick={() => goTo(item.href)}>{item.label}</a>
            ))}
            <div className="nav-more">
              <button className="nav-more-button" aria-expanded={moreOpen} onClick={() => setMoreOpen((open) => !open)}>More <ChevronDown size={14} /></button>
              {moreOpen ? <div className="more-menu">{moreItems.filter((item) => sectionEnabled(item.key) && sectionNavVisible(item.key) && sectionHasContent(item.key)).map((item) => { const href = `#${item.key}`; return <a key={item.key} href={href} onClick={() => goTo(href)}>{item.label}</a>; })}</div> : null}
            </div>
            {sectionEnabled("contact") && sectionNavVisible("contact") && sectionHasContent("contact") ? <a href="#contact" className="nav-contact" onClick={() => goTo("#contact")}>Contact <ArrowUpRight size={14} /></a> : null}
          </nav>
          <button className="mobile-menu-button" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div id="main-content">
        <section className="hero section-frame" id="about" hidden={!sectionEnabled("about") || !sectionHasContent("about")}>
          <div className="hero-copy">
            <div className="eyebrow">{profile?.currentStatus ? <><StatusDot /> {profile.currentStatus}</> : null}</div>
            <p className="hero-kicker">{profile?.professionalId}</p>
            <h1>{profile?.heading}</h1>
            <p className="hero-name">{profile?.fullName}</p>
            <p className="hero-intro">{profile?.description}</p>
            <div className="hero-actions">
              {profile?.primaryButtonHref ? <a className="button button-primary" href={profile.primaryButtonHref} onClick={() => goTo(profile.primaryButtonHref ?? "#work")}>{profile.primaryButtonLabel ?? "View selected work"} <ArrowUpRight size={16} /></a> : null}
              {profile?.cvUrl ? <a className="button button-quiet" href={profile.cvUrl} target="_blank" rel="noreferrer"><Download size={16} /> {profile.cvLabel ?? profile.secondaryButtonLabel ?? "Download CV"}</a> : null}
            </div>
            <div className="social-row" aria-label="Configured social links">{profile?.githubUrl ? <a className="social-placeholder" href={profile.githubUrl} target="_blank" rel="noreferrer"><GitBranch size={17} /> GitHub</a> : null}
            {profile?.linkedinUrl ? <a className="social-placeholder" href={profile.linkedinUrl} target="_blank" rel="noreferrer"><Network size={17} /> LinkedIn</a> : null}
            {profile?.email ? <a className="social-placeholder" href={`mailto:${profile.email}`}><Mail size={17} /> Email</a> : null}{additionalSocialLinks.map((link) => <a className="social-placeholder" href={link.url} target="_blank" rel="noreferrer" key={link.url}><ExternalLink size={17} /> {link.label}</a>)}</div>
          </div>
          <div className="hero-profile" aria-label={profile?.portraitAltText ?? "Profile photograph"}>
            <div className="hero-light" />
            {profile?.portraitUrl ? <img className="portrait-image" src={profile.portraitUrl} alt={profile.portraitAltText || `${profile.fullName} portrait`} style={{ objectPosition: `${profile.portraitPositionX}% ${profile.portraitPositionY}%`, transform: `scale(${profile.portraitScale})` }} /> : null}
            <div className="hero-index">01 / profile</div>
            {profile?.location ? <div className="hero-coordinate">{profile.location}</div> : null}
          </div>
          <div className="hero-footerline"><span>Scroll to explore</span><span className="hero-line" /><span>{profile?.location}</span></div>
        </section>

        <section className="logo-strip section-frame" aria-label="Technology stack" hidden={!sectionEnabled("technologies") || !sectionHasContent("technologies")}>
          <div className="strip-caption"><span>Tools I work with</span><span className="mono">/ {displayTechnologies.length} selected</span></div>
          <div className={`logo-marquee ${marqueePaused ? "is-paused" : ""}`} onMouseEnter={() => setMarqueePaused(true)} onMouseLeave={() => setMarqueePaused(false)}>
            <div className="logo-track">
              {displayTechnologies.concat(displayTechnologies).map((technology, index) => <span className="logo-word" tabIndex={0} key={`${technology.id}-${index}`} title={technology.name}><TechnologyLogo name={technology.name} iconSlug={technology.iconSlug} logoUrl={technology.logoUrl} /></span>)}
            </div>
          </div>
          <button className="marquee-control" onClick={() => setMarqueePaused((paused) => !paused)} aria-label={marqueePaused ? "Play technology marquee" : "Pause technology marquee"}>{marqueePaused ? <Play size={14} /> : <Pause size={14} />}</button>
        </section>


        <section className="content-section section-frame" id="academic" hidden={!sectionEnabled("academic") || !sectionHasContent("academic")}><SectionHeading number="02" title={sectionCopy("academic", "Academic Background").title} intro={sectionCopy("academic", "Academic Background", "A foundation in accounting information systems, with a growing pull toward data and software.").intro} />
        <div className="academic-layout">
          <div className="academic-main editorial-panel">
            <div className="panel-topline"><span className="mono">EDU / 01</span><GraduationCap size={18} /></div>
            <h3>{academic?.institution ?? ""}</h3>
            <p className="large-muted">{academic?.degree ?? ""}</p>
          </div>
          <div className="gpa-panel editorial-panel"><span className="mono">ACADEMIC RECORD</span><strong>{academic?.gpa ?? ""}</strong><span className="gpa-denom">{academic?.gpa ? "recorded GPA" : ""}</span>{academic?.distinction ? <span className="distinction"><Check size={14} /> {academic.distinction}</span> : null}</div>
          <div className="academic-note editorial-panel"><Quote size={18} /><p>Good systems make complex work easier to understand.</p><span className="mono">PERSONAL PRINCIPLE / 01</span></div>
        </div></section>

        <section className="content-section section-frame" id="experience" hidden={!sectionEnabled("experience") || !sectionHasContent("experience")}><SectionHeading number="03" title={sectionCopy("experience", "Professional Journey").title} intro={sectionCopy("experience", "Professional Journey", "Early work across finance operations, support systems, and practical technology.").intro} />
        <div className="timeline-list">
          {currentExperience ? <article className="timeline-item is-current"><div className="timeline-marker"><StatusDot /></div><div className="timeline-date mono">{currentExperience.startDate?.toISOString().slice(0, 7) ?? "Current"} / {currentExperience.isCurrent ? "PRESENT" : currentExperience.endDate?.toISOString().slice(0, 7) ?? "END"}</div><div className="timeline-content"><div className="timeline-company"><div className="company-mark">{currentExperience.organization.slice(0, 2).toUpperCase()}</div><div><h3>{currentExperience.organization}</h3><p>{currentExperience.department ?? currentExperience.position}</p></div></div><span className="tag tag-green">{currentExperience.isCurrent ? "Current" : currentExperience.employmentType ?? ""}</span><button className="text-button" onClick={() => setExpandedExperience((expanded) => !expanded)}>{expandedExperience ? "Hide context" : "View context"} <ChevronDown size={14} className={expandedExperience ? "rotate" : ""} /></button>{expandedExperience ? <div className="timeline-detail"><p>{currentExperience.responsibilities ?? "More context will be added from the admin dashboard."}</p></div> : null}</div></article> : <div className="empty-section">No published experience records.</div>}
          {previousExperience ? <article className="timeline-item"><div className="timeline-marker"><CircleDot size={12} /></div><div className="timeline-date mono">{previousExperience.startDate?.toISOString().slice(0, 7) ?? "Published"} / {previousExperience.endDate?.toISOString().slice(0, 7) ?? "Completed"}</div><div className="timeline-content"><div className="timeline-company"><div className="company-mark company-mark-light">{previousExperience.organization.slice(0, 1).toUpperCase()}</div><div><h3>{previousExperience.organization}</h3><p>{previousExperience.position}</p></div></div><span className="tag">{previousExperience.employmentType ?? ""}</span><p className="timeline-muted">{previousExperience.responsibilities ?? "Responsibilities and documentation are managed from the dashboard."}</p></div></article> : null}
        </div></section>
        <section className="content-section projects-section section-frame" id="work" hidden={!sectionEnabled("work") || !sectionHasContent("work")}><SectionHeading number="04" title="Things I&apos;ve built." intro="A selection of practical digital solutions and independent projects." />
        {flagshipProject ? <article className="flagship-project project-surface">
          <div className="flagship-copy"><span className="project-eyebrow">01 / flagship project</span><h3>{flagshipProject.title}</h3><p>{flagshipProject.description}</p><div className="project-stack">{flagshipProject.stack.map((item) => <span key={item}>{item}</span>)}</div><button className="button button-outline" onClick={() => setSelectedProject(flagshipProject)}>Explore project <ArrowUpRight size={16} /></button></div>
          <div className="flagship-visual" aria-label="Text-based project presentation"><div className="browser-bar"><span /><span /><span /><em>{flagshipProject.title.toLowerCase().replaceAll(" ", "-")} / overview</em></div><div className="product-layout"><div className="product-sidebar"><b>{flagshipProject.title.slice(0, 1)}</b><span /><span /><span /><span /></div><div className="product-main"><div className="product-heading"><span>{flagshipProject.eyebrow}</span><i>Workspace</i></div><div className="product-rule" /><div className="product-cells"><div><small>Current view</small><strong>Published project</strong></div><div><small>Data source</small><strong>Verified record</strong></div></div><div className="product-blank"><PanelTop size={22} /><span>{flagshipProject.detail}</span></div></div></div></div>
        </article> : null}
        <div className="project-grid">{supportingProjects.map((project, index) => <article className="project-card" key={project.title}><div className={`project-card-visual visual-${project.accent}`}><span className="mono">0{index + 2}</span><span className="visual-mark">{project.title.split(" ").map((word) => word[0]).join("")}</span><span className="visual-status"><StatusDot color={project.accent === "green" ? "green" : "muted"} /> {project.status}</span></div><div className="project-card-body"><span className="project-eyebrow">{project.eyebrow}</span><h3>{project.title}</h3><p>{project.description}</p><div className="project-card-footer"><span>{project.stack.join(" / ")}</span><button aria-label={`Open ${project.title} details`} onClick={() => setSelectedProject(project)}><ArrowUpRight size={17} /></button></div></div></article>)}</div></section>

        <section className="content-section activity-section section-frame" id="activity" hidden={!sectionEnabled("activity") || !sectionHasContent("activity")}><SectionHeading number="05" title="Always building." intro="A place for verified development activity, not invented momentum." />
        <div className="activity-layout">
          <article className="activity-card github-card">
            <div className="activity-card-heading"><div><span className="mono">GITHUB / CONTRIBUTIONS</span><h3>Contribution history</h3></div><GitBranch size={22} /></div>
            {githubActivity.configured && githubActivity.days ? <div className="contribution-data"><div className="contribution-total"><strong>{githubActivity.total ?? 0}</strong><span>verified contributions</span></div><div className="contribution-grid" aria-label="GitHub contribution calendar">{githubActivity.days.map((day) => <span className={`contribution-cell level-${day.level.toLowerCase()}`} key={day.date} title={`${day.count} contributions on ${day.date}`} tabIndex={0} aria-label={`${day.count} contributions on ${day.date}`} />)}</div><span className="sync-note"><StatusDot color="green" /> {githubActivity.total ?? 0} contributions loaded</span></div> : null}
          </article>
          <article className="activity-card changelog-card">
            <div className="activity-card-heading"><div><span className="mono">RECENTLY UPDATED</span><h3>Project changelog</h3></div><FolderGit2 size={22} /></div>
            {changelogEntries.length > 0 ? <div className="live-changelog">{changelogEntries.slice(0, 4).map((entry) => <a className="live-changelog-row" href={entry.url} target="_blank" rel="noreferrer" key={entry.sha}><span className="changelog-dot" /><span className="changelog-copy"><strong>{entry.title}</strong><span>{entry.category} / {entry.sha.slice(0, 7)}</span></span><ExternalLink size={14} /></a>)}</div> : null}
            {changelogEntries.length > 0 ? <span className="sync-note"><StatusDot color="green" /> Verified data loaded</span> : null}
          </article>
        </div></section>

        <section className="content-section lab-section section-frame" id="lab" hidden={!sectionEnabled("lab") || !sectionHasContent("lab")}><SectionHeading number="06" title="The Lab." intro="A space for curiosity, experimentation, and exploration." />
        <div className="lab-showcase"><div className="lab-visual"><span className="lab-grid" /><div className="lab-orbit orbit-one" /><div className="lab-orbit orbit-two" /><div className="lab-core"><Sparkles size={22} /><span>motion / trace</span></div><span className="lab-coordinate mono">EXPERIMENT 0{labIndex + 1}</span></div><div className="lab-copy"><span className="project-eyebrow">Project lab / {activeLab?.status ?? ""}</span><h3>{activeLab?.title ?? ""}</h3><p>{activeLab?.description ?? ""}</p><span className="lab-stack mono">{activeLab?.stack ?? ""}</span>{labExperiments.length > 1 ? <div className="lab-controls"><button onClick={() => setLabIndex((index) => (index + labExperiments.length - 1) % labExperiments.length)} aria-label="Previous experiment"><ChevronLeft size={17} /></button><span>{String(labIndex + 1).padStart(2, "0")} <span>/ {String(labExperiments.length).padStart(2, "0")}</span></span><button onClick={() => setLabIndex((index) => (index + 1) % labExperiments.length)} aria-label="Next experiment"><ChevronRight size={17} /></button></div> : null}</div></div></section>

        <section className="content-section publication-section section-frame" id="research" hidden={!sectionEnabled("research") || !sectionHasContent("research")}><SectionHeading number="07" title={sectionCopy("research", "Research & Publications").title} intro={sectionCopy("research", "Research & Publications", "Questions, methods, and findings presented with the evidence they have earned.").intro} />
        {portfolio?.publications[0] ? <article className="publication-row"><div className="publication-year mono">{portfolio.publications[0].year ?? "Published"}</div><div className="publication-copy"><span className="tag">Research publication</span><h3>{portfolio.publications[0].title}</h3><p>{portfolio.publications[0].abstract ?? ""}</p>{publicationExpanded ? <div className="publication-details"><span className="mono">PUBLICATION DETAILS</span><p>{portfolio.publications[0].methodology ?? ""}</p></div> : null}</div><button className="icon-button" onClick={() => setPublicationExpanded((expanded) => !expanded)} aria-label={publicationExpanded ? "Hide publication details" : "Open publication details"} aria-expanded={publicationExpanded}><ArrowUpRight size={17} /></button></article> : <div className="empty-section"><FileText size={18} /><div><strong>No published research records</strong><p>Add a verified publication from the admin dashboard.</p></div></div>}</section>

        <section className="content-section editorial-list-section section-frame" id="organizations" hidden={!sectionEnabled("organizations") || !sectionHasContent("organizations")}><SectionHeading number="08" title={sectionCopy("organizations", "Organizations & Leadership").title} intro={sectionCopy("organizations", "Organizations & Leadership", "A structured record of communities, teaching, and shared responsibility.").intro} /><div className="editorial-list">{(portfolio?.organizations ?? []).map((item, index) => <div className="editorial-row" key={item.id}><span className="mono">0{index + 1}</span><strong>{item.name}{item.position ? ` / ${item.position}` : ""}</strong><span className="row-note">{item.period ?? ""}</span><ChevronDown size={16} /></div>)}</div></section>

        <section className="content-section recognition-section section-frame" id="achievements" hidden={!sectionEnabled("achievements") || !sectionHasContent("achievements")}><SectionHeading number="09" title={sectionCopy("achievements", "Achievements & Recognition").title} intro={sectionCopy("achievements", "Achievements & Recognition", "Evidence-led milestones, with participation kept distinct from awards.").intro} /><div className="recognition-grid">{(portfolio?.achievements ?? []).map((item, index) => <article key={item.id}><span className="mono">0{index + 1} / {item.category ?? "RECOGNITION"}</span><h3>{item.title}</h3><p>{item.issuer ?? item.description ?? ""}</p></article>)}</div></section>

        <section className="content-section credentials-section section-frame" id="certifications" hidden={!sectionEnabled("certifications") || !sectionHasContent("certifications")}><SectionHeading number="10" title={sectionCopy("certifications", "Certifications").title} intro={sectionCopy("certifications", "Certifications", "Verified credentials, kept compact and easy to inspect.").intro} />{portfolio?.certifications.length ? <div className="project-grid">{portfolio.certifications.map((item) => <article className="project-card" key={item.id}><div className="project-card-body"><span className="project-eyebrow">{item.issuer}</span><h3>{item.title}</h3><p>{item.verificationUrl ? "Verification link available." : ""}</p></div></article>)}</div> : <div className="empty-section"><FileText size={18} /><div><strong>No published certifications yet</strong><p>Certificates, verification links, and public identifiers can be managed from the private dashboard.</p></div></div>}</section>

        <section className="content-section gallery-section section-frame" id="gallery" hidden={!sectionEnabled("gallery") || !sectionHasContent("gallery")}><SectionHeading number="11" title={sectionCopy("gallery", "Beyond the screen.").title} intro={sectionCopy("gallery", "Beyond the screen.", "A curated archive of the places, people, and questions around the work.").intro} />{displayGallery.length ? <div className="gallery-grid">{displayGallery.map((item, index) => <button className={`gallery-item ${item.tone} gallery-item-${index + 1}`} key={item.title} onClick={() => setSelectedGallery(item)}><span className="gallery-index mono">0{index + 1}</span>{item.mediaUrl ? <img className="gallery-image" src={item.mediaUrl} alt={item.title} /> : <span className="gallery-shape" />}<span className="gallery-label"><small>{item.label}</small><strong>{item.title}</strong><em>{item.meta}</em></span></button>)}</div> : <div className="empty-section">No published gallery items yet.</div>}</section>

        <section className="content-section toolbox-section section-frame" id="toolbox" hidden={!sectionEnabled("toolbox") || !sectionHasContent("toolbox")}><SectionHeading number="12" title={sectionCopy("toolbox", "What I work with.").title} intro={sectionCopy("toolbox", "What I work with.", "Capabilities grouped by the way they are applied, not by arbitrary proficiency percentages.").intro} /><div className="expertise-grid">{displayExpertise.map((group) => { const Icon = group.icon; return <article className="expertise-card" key={group.title}><div className="expertise-icon"><Icon size={18} /></div><h3>{group.title}</h3><p>{group.description}</p><ul>{group.items.map((item) => <li key={item}><span />{item}</li>)}</ul></article>; })}</div></section>

        <section className="contact-section section-frame" id="contact" hidden={!sectionEnabled("contact") || !sectionHasContent("contact")}><div className="contact-rule" /><span className="mono">13 / CONTACT</span><h2>Let&apos;s build something meaningful.</h2><p>Open to meaningful collaboration and professional opportunities.</p><div className="contact-actions">{profile?.email ? <a className="button button-primary" href={`mailto:${profile.email}`}><Mail size={16} /> {profile.email}</a> : null}{profile?.cvUrl ? <a className="button button-outline" href={profile.cvUrl} target="_blank" rel="noreferrer"><Download size={16} /> Download CV</a> : null}</div></section>
        {customSections?.map((section, index) => <section className="content-section section-frame" id={section.key} key={section.id} style={{ order: section.displayOrder + 2 }}><SectionHeading number={`C${String(index + 1).padStart(2, "0")}`} title={section.title} intro={section.description ?? undefined} /><div className="editorial-panel"><p>{section.content}</p></div></section>)}

      </div>

      <footer className="site-footer section-frame"><div className="footer-brand">wildan<span>.</span></div><span>© {currentYear ?? ""} Muhammad Wildan Haidar Astofuat</span><a href="#about" onClick={() => goTo("#about")}>Back to top <ArrowUpRight size={14} /></a></footer>

      {selectedProject ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedProject(null); }}><div className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><div className="modal-top"><span className="mono">PROJECT DETAIL</span><button className="icon-button" onClick={() => setSelectedProject(null)} aria-label="Close project detail"><X size={18} /></button></div><span className="project-eyebrow">{selectedProject.eyebrow}</span><h2 id="project-modal-title">{selectedProject.title}</h2><p>{selectedProject.description}</p><div className="modal-detail-block"><span className="mono">PUBLICATION STATUS</span><p>{selectedProject.detail}</p></div><div className="project-stack">{selectedProject.stack.map((item) => <span key={item}>{item}</span>)}</div><button className="button button-outline" onClick={() => setSelectedProject(null)}>Close detail <X size={16} /></button></div></div> : null}
      {selectedGallery ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedGallery(null); }}><div className="gallery-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-modal-title"><div className={`gallery-modal-visual ${selectedGallery.tone}`}><span className="gallery-shape" /><span className="mono">{selectedGallery.meta}</span></div><div className="modal-top"><div><span className="mono">{selectedGallery.label}</span><h2 id="gallery-modal-title">{selectedGallery.title}</h2></div><button className="icon-button" onClick={() => setSelectedGallery(null)} aria-label="Close gallery detail"><X size={18} /></button></div></div></div> : null}
    </main>
  );
}
