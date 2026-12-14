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
import { useEffect, useMemo, useState } from "react";
import { siDjango, siGit, siGithub, siJavascript, siNeon, siNumpy, siPandas, siPostgresql, siPython, siScikitlearn, siSqlite, siVercel } from "simple-icons";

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
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Muhammad Wildan Haidar Astofuat",
  jobTitle: "Finance, Data, and Technology Professional",
  description: "Building practical digital solutions at the intersection of financial analysis, data, and technology.",
};
type ChangelogActivity = { configured: boolean; entries: { sha: string; title: string; category: string; url: string; date: string | null }[]; error?: string };

const navItems = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Activity", href: "#activity" },
];

const technologyNames = [
  "Python",
  "Django",
  "JavaScript",
  "PostgreSQL",
  "SQLite",
  "Git",
  "GitHub",
  "Neon",
  "Vercel",
  "Pandas",
  "NumPy",
  "Scikit-learn",
  "Excel",
];
const technologyIcons = { Python: siPython, Django: siDjango, JavaScript: siJavascript, PostgreSQL: siPostgresql, SQLite: siSqlite, Git: siGit, GitHub: siGithub, Neon: siNeon, Vercel: siVercel, Pandas: siPandas, NumPy: siNumpy, "Scikit-learn": siScikitlearn };

function TechnologyLogo({ name }: { name: string }) {
  const icon = technologyIcons[name as keyof typeof technologyIcons];
  if (!icon) return <span className="logo-fallback">{name}</span>;
  return <><svg className="logo-svg" viewBox="0 0 24 24" aria-hidden="true" style={{ color: `#${icon.hex}` }}><path d={icon.path} /></svg><span className="sr-only">{name}</span></>;
}

const projects: Project[] = [
  {
    title: "Tel-U TLH Hub",
    eyebrow: "Flagship project / finance systems",
    description:
      "A practical digital workspace for a university finance workflow. The public case detail stays intentionally factual until verified project material is connected.",
    stack: ["Django", "PostgreSQL", "JavaScript"],
    status: "Selected work",
    accent: "steel",
    detail:
      "Project detail, implementation notes, screenshots, and outcomes can be published from the private dashboard when they are approved.",
  },
  {
    title: "Financial Overview",
    eyebrow: "Data / finance",
    description:
      "A focused view for translating financial records into useful signals and readable decisions.",
    stack: ["Python", "Pandas", "Data visualization"],
    status: "In progress",
    accent: "green",
    detail:
      "The project entry is ready for a verified repository, screenshots, and public-facing notes.",
  },
  {
    title: "Personal Finance Tracker",
    eyebrow: "Productivity / systems",
    description:
      "A lightweight personal system for organizing spending context without turning the interface into a spreadsheet wall.",
    stack: ["Python", "SQLite", "Interface design"],
    status: "Prototype",
    accent: "silver",
    detail:
      "A full project story can be added after the underlying work and supporting media are reviewed.",
  },
  {
    title: "PDF Toolkit",
    eyebrow: "Automation / tooling",
    description:
      "Small utilities that make document-heavy work easier to inspect, transform, and reuse.",
    stack: ["Python", "Automation", "Files"],
    status: "Experiment",
    accent: "amber",
    detail:
      "The public presentation intentionally avoids fabricated screenshots and performance claims.",
  },
];

const expertise = [
  {
    title: "Finance & accounting",
    icon: BriefcaseBusiness,
    description: "Turning financial records into clear operational context.",
    items: ["Revenue assurance", "Financial analysis", "Financial reporting", "Accounting information systems"],
  },
  {
    title: "Software development",
    icon: Code2,
    description: "Building useful web tools around real workflows.",
    items: ["Python", "Django", "JavaScript", "Web application development"],
  },
  {
    title: "Data science & analytics",
    icon: Layers3,
    description: "Exploring patterns, models, and decisions with care.",
    items: ["Pandas", "NumPy", "Scikit-learn", "Data visualization"],
  },
  {
    title: "Systems & automation",
    icon: MonitorCog,
    description: "Connecting dependable tools across the work surface.",
    items: ["PostgreSQL", "SQLite", "GitHub", "Vercel", "Process automation"],
  },
];

const galleryItems = [
  { label: "Graduation", title: "Academic milestone", meta: "2026", tone: "gallery-slate" },
  { label: "Speaking", title: "Sharing the work", meta: "Documentation ready", tone: "gallery-blue" },
  { label: "Research", title: "Questions worth testing", meta: "EduJurnal study", tone: "gallery-amber" },
  { label: "Organizations", title: "Building with others", meta: "Leadership archive", tone: "gallery-green" },
];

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

export default function Home() {
  const [activeSection, setActiveSection] = useState("about");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedGallery, setSelectedGallery] = useState<(typeof galleryItems)[number] | null>(null);
  const [labIndex, setLabIndex] = useState(0);
  const [expandedExperience, setExpandedExperience] = useState(false);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
  const [publicationExpanded, setPublicationExpanded] = useState(false);
  const [githubActivity, setGithubActivity] = useState<GithubActivity>({ configured: false });
  const [changelogActivity, setChangelogActivity] = useState<ChangelogActivity>({ configured: false, entries: [] });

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

  const activeLab = useMemo(
    () => [
      { title: "Motion Trails Studio", description: "A computer vision experiment exploring movement as a visual trace.", stack: "Python / Computer vision", status: "Experimental" },
      { title: "Interface notes", description: "A small archive of interactions worth testing before they become features.", stack: "Prototyping / systems", status: "Concept" },
      { title: "Data stories", description: "Early studies in making analytical work feel calm, legible, and human.", stack: "Pandas / visualization", status: "In development" },
    ][labIndex],
    [labIndex],
  );

  const goTo = (href: string) => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="nav-wrap">
          <a className="brand" href="#about" aria-label="wildan home" onClick={() => goTo("#about")}>
            wildan<span>.</span>
          </a>
          <nav className={`primary-nav ${mobileMenuOpen ? "is-open" : ""}`} aria-label="Primary navigation">
            {navItems.map((item) => (
              <a className={activeSection === item.href.slice(1) ? "is-active" : ""} href={item.href} key={item.href} onClick={() => goTo(item.href)}>{item.label}</a>
            ))}
            <div className="nav-more">
              <button className="nav-more-button" aria-expanded={moreOpen} onClick={() => setMoreOpen((open) => !open)}>
                More <ChevronDown size={14} />
              </button>
              {moreOpen ? (
                <div className="more-menu">
                  {["Research", "Organizations", "Achievements", "Certifications", "Gallery", "Toolbox"].map((label) => {
                    const href = `#${label.toLowerCase()}`;
                    return <a key={label} href={href} onClick={() => goTo(href)}>{label}</a>;
                  })}
                </div>
              ) : null}
            </div>
            <a href="#contact" className="nav-contact" onClick={() => goTo("#contact")}>Contact <ArrowUpRight size={14} /></a>
          </nav>
          <button className="mobile-menu-button" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <div id="main-content">
        <section className="hero section-frame" id="about">
          <div className="hero-copy">
            <div className="eyebrow"><StatusDot /> Currently at Telkom University</div>
            <p className="hero-kicker">Finance / Data / Technology</p>
            <h1>Hi, I&apos;m <em>Wildan.</em></h1>
            <p className="hero-name">Muhammad Wildan Haidar Astofuat</p>
            <p className="hero-intro">Building practical digital solutions at the intersection of financial analysis, data, and technology.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#work" onClick={() => goTo("#work")}>Explore my work <ArrowUpRight size={16} /></a>
              <span className="button button-quiet button-disabled" aria-label="CV download will be configured from the admin dashboard"><Download size={16} /> Download CV</span>
            </div>
            <div className="social-row" aria-label="Configured social links">
              <span className="social-placeholder"><GitBranch size={17} /> GitHub pending</span>
              <span className="social-placeholder"><Network size={17} /> LinkedIn pending</span>
            </div>
          </div>
          <div className="hero-profile" aria-label="Portrait placeholder">
            <div className="hero-light" />
            <div className="portrait-placeholder">
              <span className="portrait-initials">MW</span>
              <span className="portrait-note">Portrait will appear here when uploaded</span>
            </div>
            <div className="hero-index">01 / profile</div>
            <div className="hero-coordinate">-06.97 / 107.63</div>
          </div>
          <div className="hero-footerline"><span>Scroll to explore</span><span className="hero-line" /><span>Based in Bandung, ID</span></div>
        </section>

        <section className="logo-strip section-frame" aria-label="Technology stack">
          <div className="strip-caption"><span>Tools I work with</span><span className="mono">/ 13 selected</span></div>
          <div className={`logo-marquee ${marqueePaused ? "is-paused" : ""}`} onMouseEnter={() => setMarqueePaused(true)} onMouseLeave={() => setMarqueePaused(false)}>
            <div className="logo-track">
              {[...technologyNames, ...technologyNames].map((name, index) => <span className="logo-word" tabIndex={0} key={`${name}-${index}`} title={name}><TechnologyLogo name={name} /></span>)}
            </div>
          </div>
          <button className="marquee-control" onClick={() => setMarqueePaused((paused) => !paused)} aria-label={marqueePaused ? "Play technology marquee" : "Pause technology marquee"}>{marqueePaused ? <Play size={14} /> : <Pause size={14} />}</button>
        </section>

        <section className="content-section section-frame" id="academic">
          <SectionHeading number="02" title="Academic Background" intro="A foundation in accounting information systems, with a growing pull toward data and software." />
          <div className="academic-layout">
            <div className="academic-main editorial-panel">
              <div className="panel-topline"><span className="mono">EDU / 01</span><GraduationCap size={18} /></div>
              <h3>Telkom University</h3>
              <p className="large-muted">Diploma in Accounting Information Systems</p>
              <div className="academic-meta"><span>Graduated 2026</span><span>Bandung, Indonesia</span></div>
            </div>
            <div className="gpa-panel editorial-panel"><span className="mono">ACADEMIC RECORD</span><strong>3.86</strong><span className="gpa-denom">/ 4.00 GPA</span><span className="distinction"><Check size={14} /> Cum Laude</span></div>
            <div className="academic-note editorial-panel"><Quote size={18} /><p>Good systems make complex work easier to understand.</p><span className="mono">PERSONAL PRINCIPLE / 01</span></div>
          </div>
        </section>

        <section className="content-section section-frame" id="experience">
          <SectionHeading number="03" title="Professional Journey" intro="Early work across finance operations, support systems, and practical technology." />
          <div className="timeline-list">
            <article className="timeline-item is-current">
              <div className="timeline-marker"><StatusDot /></div>
              <div className="timeline-date mono">AUG 2026 / PRESENT</div>
              <div className="timeline-content"><div className="timeline-company"><div className="company-mark">TU</div><div><h3>Telkom University</h3><p>Directorate of Finance / Revenue Assurance &amp; Support System</p></div></div><span className="tag tag-green">Current</span><button className="text-button" onClick={() => setExpandedExperience((expanded) => !expanded)}>{expandedExperience ? "Hide context" : "View context"} <ChevronDown size={14} className={expandedExperience ? "rotate" : ""} /></button>{expandedExperience ? <div className="timeline-detail"><p>Responsibilities, competencies, and related projects will be published here after the record is reviewed and approved.</p></div> : null}</div>
            </article>
            <article className="timeline-item">
              <div className="timeline-marker"><CircleDot size={12} /></div>
              <div className="timeline-date mono">JUL 2025 / MAY 2026</div>
              <div className="timeline-content"><div className="timeline-company"><div className="company-mark company-mark-light">K</div><div><h3>KKDBEST</h3><p>Internship</p></div></div><span className="tag">Completed</span><p className="timeline-muted">Responsibilities and documentation are managed privately until approved for publication.</p></div>
            </article>
          </div>
        </section>
        <section className="content-section projects-section section-frame" id="work">
          <SectionHeading number="04" title="Things I&apos;ve built." intro="A selection of practical digital solutions and independent projects." />
          <article className="flagship-project project-surface">
            <div className="flagship-copy"><span className="project-eyebrow">01 / flagship project</span><h3>{projects[0].title}</h3><p>{projects[0].description}</p><div className="project-stack">{projects[0].stack.map((item) => <span key={item}>{item}</span>)}</div><button className="button button-outline" onClick={() => setSelectedProject(projects[0])}>Explore project <ArrowUpRight size={16} /></button></div>
            <div className="flagship-visual" aria-label="Text-based project presentation because screenshots are not configured"><div className="browser-bar"><span /><span /><span /><em>tel-u-tlh-hub / overview</em></div><div className="product-layout"><div className="product-sidebar"><b>T</b><span /><span /><span /><span /></div><div className="product-main"><div className="product-heading"><span>Revenue assurance</span><i>Workspace</i></div><div className="product-rule" /><div className="product-cells"><div><small>Current view</small><strong>Operations</strong></div><div><small>Data source</small><strong>Connected when approved</strong></div></div><div className="product-blank"><PanelTop size={22} /><span>Verified product screenshots will be added from the dashboard.</span></div></div></div></div>
          </article>
          <div className="project-grid">{projects.slice(1).map((project, index) => <article className="project-card" key={project.title}><div className={`project-card-visual visual-${project.accent}`}><span className="mono">0{index + 2}</span><span className="visual-mark">{project.title.split(" ").map((word) => word[0]).join("")}</span><span className="visual-status"><StatusDot color={project.accent === "green" ? "green" : "muted"} /> {project.status}</span></div><div className="project-card-body"><span className="project-eyebrow">{project.eyebrow}</span><h3>{project.title}</h3><p>{project.description}</p><div className="project-card-footer"><span>{project.stack.join(" / ")}</span><button aria-label={`Open ${project.title} details`} onClick={() => setSelectedProject(project)}><ArrowUpRight size={17} /></button></div></div></article>)}</div>
        </section>

        <section className="content-section activity-section section-frame" id="activity">
          <SectionHeading number="05" title="Always building." intro="A place for verified development activity, not invented momentum." />
          <div className="activity-layout">
            <article className="activity-card github-card">
              <div className="activity-card-heading"><div><span className="mono">GITHUB / CONTRIBUTIONS</span><h3>Contribution history</h3></div><GitBranch size={22} /></div>
              {githubActivity.configured && githubActivity.days ? <div className="contribution-data"><div className="contribution-total"><strong>{githubActivity.total ?? 0}</strong><span>verified contributions</span></div><div className="contribution-grid" aria-label="GitHub contribution calendar">{githubActivity.days.map((day) => <span className={`contribution-cell level-${day.level.toLowerCase()}`} key={day.date} title={`${day.count} contributions on ${day.date}`} tabIndex={0} aria-label={`${day.count} contributions on ${day.date}`} />)}</div><span className="sync-note"><StatusDot color="green" /> {githubActivity.total ?? 0} contributions loaded</span></div> : <div className="empty-activity"><div className="empty-icon"><GitBranch size={20} /></div><strong>Connect GitHub to show actual activity</strong><p>{githubActivity.error ?? "The public calendar stays quiet until an approved account is synchronized. No simulated contributions."}</p><span className="sync-note"><StatusDot color="muted" /> Not configured</span></div>}
            </article>
            <article className="activity-card changelog-card">
              <div className="activity-card-heading"><div><span className="mono">RECENTLY UPDATED</span><h3>Project changelog</h3></div><FolderGit2 size={22} /></div>
              {changelogActivity.entries.length > 0 ? <div className="live-changelog">{changelogActivity.entries.slice(0, 4).map((entry) => <a className="live-changelog-row" href={entry.url} target="_blank" rel="noreferrer" key={entry.sha}><span className="changelog-dot" /><span className="changelog-copy"><strong>{entry.title}</strong><span>{entry.category} / {entry.sha.slice(0, 7)}</span></span><ExternalLink size={14} /></a>)}</div> : <div className="changelog-empty"><div className="changelog-line"><span className="changelog-dot" /><span className="changelog-copy"><strong>Approved repositories will appear here.</strong><span>{changelogActivity.error ?? "Commit titles remain as written unless an administrator adds a public title."}</span></span></div><div className="changelog-line"><span className="changelog-dot" /><span className="changelog-copy"><strong>Private activity stays private.</strong><span>Only allowlisted repositories and branches can be published.</span></span></div></div>}
              <span className="sync-note"><StatusDot color={changelogActivity.entries.length > 0 ? "green" : "muted"} /> {changelogActivity.entries.length > 0 ? "Verified data loaded" : "Last successful sync: not configured"}</span>
            </article>
          </div>
        </section>

        <section className="content-section lab-section section-frame" id="lab">
          <SectionHeading number="06" title="The Lab." intro="A space for curiosity, experimentation, and exploration." />
          <div className="lab-showcase"><div className="lab-visual"><span className="lab-grid" /><div className="lab-orbit orbit-one" /><div className="lab-orbit orbit-two" /><div className="lab-core"><Sparkles size={22} /><span>motion / trace</span></div><span className="lab-coordinate mono">EXPERIMENT 0{labIndex + 1}</span></div><div className="lab-copy"><span className="project-eyebrow">Project lab / {activeLab.status}</span><h3>{activeLab.title}</h3><p>{activeLab.description}</p><span className="lab-stack mono">{activeLab.stack}</span><div className="lab-controls"><button onClick={() => setLabIndex((index) => (index + 2) % 3)} aria-label="Previous experiment"><ChevronLeft size={17} /></button><span>{String(labIndex + 1).padStart(2, "0")} <span>/ 03</span></span><button onClick={() => setLabIndex((index) => (index + 1) % 3)} aria-label="Next experiment"><ChevronRight size={17} /></button></div></div></div>
        </section>

        <section className="content-section publication-section section-frame" id="research">
          <article className="publication-row"><div className="publication-year mono">2026</div><div className="publication-copy"><span className="tag">Research publication</span><h3>Comparative Analysis of K-Means, K-Means++, MiniBatchKMeans for Clustering Student Performance in EduJurnal Platform.</h3><p>Publication metadata, authors, indexing, DOI, and the full abstract will appear after they are verified.</p>{publicationExpanded ? <div className="publication-details"><span className="mono">DETAILS PENDING REVIEW</span><p>The methodology, verified authorship, venue, and publication link will be added from the private dashboard before this record is published.</p></div> : null}</div><button className="icon-button" onClick={() => setPublicationExpanded((expanded) => !expanded)} aria-label={publicationExpanded ? "Hide publication details" : "Open publication details"} aria-expanded={publicationExpanded}><ArrowUpRight size={17} /></button></article>
        </section>

        <section className="content-section editorial-list-section section-frame" id="organizations"><SectionHeading number="08" title="Organizations & Leadership" intro="A structured record of communities, teaching, and shared responsibility." /><div className="editorial-list">{["HIMADISA / Head of Research and Technology", "Study Group Data Science", "HIPMI / HIPVILLAGE", "Teaching Assistant experience"].map((item, index) => <div className="editorial-row" key={item}><span className="mono">0{index + 1}</span><strong>{item}</strong><span className="row-note">Details pending review</span><ChevronDown size={16} /></div>)}</div></section>

        <section className="content-section recognition-section section-frame" id="achievements"><SectionHeading number="09" title="Achievements & Recognition" intro="Evidence-led milestones, with participation kept distinct from awards." /><div className="recognition-grid"><article><span className="mono">01 / ACADEMIC</span><h3>Cum Laude graduation</h3><p>Telkom University, 2026</p></article><article><span className="mono">02 / DOCUMENTATION</span><h3>Recognition archive</h3><p>Guest speaking, research, and academic participation records are added only when supported.</p></article></div></section>

        <section className="content-section credentials-section section-frame" id="certifications"><SectionHeading number="10" title="Certifications" intro="Verified credentials, kept compact and easy to inspect." /><div className="empty-section"><FileText size={18} /><div><strong>No published certifications yet</strong><p>Certificates, verification links, and public identifiers can be managed from the private dashboard.</p></div></div></section>

        <section className="content-section gallery-section section-frame" id="gallery"><SectionHeading number="11" title="Beyond the screen." intro="A curated archive of the places, people, and questions around the work." /><div className="gallery-grid">{galleryItems.map((item, index) => <button className={`gallery-item ${item.tone} gallery-item-${index + 1}`} key={item.title} onClick={() => setSelectedGallery(item)}><span className="gallery-index mono">0{index + 1}</span><span className="gallery-shape" /><span className="gallery-label"><small>{item.label}</small><strong>{item.title}</strong><em>{item.meta}</em></span></button>)}</div></section>

        <section className="content-section toolbox-section section-frame" id="toolbox"><SectionHeading number="12" title="What I work with." intro="Capabilities grouped by the way they are applied, not by arbitrary proficiency percentages." /><div className="expertise-grid">{expertise.map((group) => { const Icon = group.icon; return <article className="expertise-card" key={group.title}><div className="expertise-icon"><Icon size={18} /></div><h3>{group.title}</h3><p>{group.description}</p><ul>{group.items.map((item) => <li key={item}><span />{item}</li>)}</ul></article>; })}</div></section>

        <section className="contact-section section-frame" id="contact"><div className="contact-rule" /><span className="mono">13 / CONTACT</span><h2>Let&apos;s build something meaningful.</h2><p>Open to meaningful collaboration and professional opportunities.</p><div className="contact-actions"><span className="button button-primary button-disabled"><Mail size={16} /> Email pending</span><span className="button button-outline button-disabled"><Download size={16} /> CV pending</span></div><span className="contact-note">Contact methods appear here once configured from the private dashboard.</span></section>
      </div>

      <footer className="site-footer section-frame"><div className="footer-brand">wildan<span>.</span></div><span>© {currentYear ?? ""} Muhammad Wildan Haidar Astofuat</span><a href="#about" onClick={() => goTo("#about")}>Back to top <ArrowUpRight size={14} /></a></footer>

      {selectedProject ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedProject(null); }}><div className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><div className="modal-top"><span className="mono">PROJECT DETAIL</span><button className="icon-button" onClick={() => setSelectedProject(null)} aria-label="Close project detail"><X size={18} /></button></div><span className="project-eyebrow">{selectedProject.eyebrow}</span><h2 id="project-modal-title">{selectedProject.title}</h2><p>{selectedProject.description}</p><div className="modal-detail-block"><span className="mono">PUBLICATION STATUS</span><p>{selectedProject.detail}</p></div><div className="project-stack">{selectedProject.stack.map((item) => <span key={item}>{item}</span>)}</div><button className="button button-outline" onClick={() => setSelectedProject(null)}>Close detail <X size={16} /></button></div></div> : null}
      {selectedGallery ? <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) setSelectedGallery(null); }}><div className="gallery-modal" role="dialog" aria-modal="true" aria-labelledby="gallery-modal-title"><div className={`gallery-modal-visual ${selectedGallery.tone}`}><span className="gallery-shape" /><span className="mono">{selectedGallery.meta}</span></div><div className="modal-top"><div><span className="mono">{selectedGallery.label}</span><h2 id="gallery-modal-title">{selectedGallery.title}</h2></div><button className="icon-button" onClick={() => setSelectedGallery(null)} aria-label="Close gallery detail"><X size={18} /></button></div><p>Gallery media and documentation are intentionally kept empty until the owner adds verified personal material.</p></div></div> : null}
    </main>
  );
}
