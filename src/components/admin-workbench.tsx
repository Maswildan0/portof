"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Field = { key: string; label: string; type?: "textarea" | "select" | "number" | "date" | "checkbox" | "url" | "color" | "media" | "social"; options?: string[]; help?: string };
type RecordValue = Record<string, unknown>;

const publicationOptions = ["DRAFT", "PUBLISHED", "ARCHIVED"];
const visibilityOptions = ["PUBLIC", "PRIVATE"];
const projectStatusOptions = ["CONCEPT", "IN_DEVELOPMENT", "EXPERIMENTAL", "COMPLETED", "ARCHIVED"];
const publicationFields: Field[] = [{ key: "status", label: "Publication", type: "select", options: publicationOptions }, { key: "visibility", label: "Visibility", type: "select", options: visibilityOptions }, { key: "displayOrder", label: "Display order", type: "number" }];
const projectPublicationFields: Field[] = [{ key: "publication", label: "Publication", type: "select", options: publicationOptions }, { key: "visibility", label: "Visibility", type: "select", options: visibilityOptions }, { key: "displayOrder", label: "Display order", type: "number" }];

const resourceFields: Record<string, Field[]> = {
  profile: [
    { key: "fullName", label: "Full name" }, { key: "displayName", label: "Display name" }, { key: "brandName", label: "Brand name" }, { key: "professionalId", label: "Professional identity" }, { key: "heading", label: "Hero headline" }, { key: "subheading", label: "Hero subheading" }, { key: "tagline", label: "Professional tagline" }, { key: "description", label: "Biography", type: "textarea" }, { key: "professionalDescription", label: "Professional description", type: "textarea" }, { key: "currentWorkplace", label: "Current workplace" }, { key: "currentPosition", label: "Current position" }, { key: "currentStatus", label: "Employment status" }, { key: "availability", label: "Availability" }, { key: "location", label: "Location" }, { key: "personalQuote", label: "Personal quote", type: "textarea" }, { key: "portraitUrl", label: "Profile photograph", type: "media" }, { key: "portraitAltText", label: "Portrait alternative text" }, { key: "portraitPositionX", label: "Portrait horizontal position", type: "number" }, { key: "portraitPositionY", label: "Portrait vertical position", type: "number" }, { key: "portraitScale", label: "Portrait scale", type: "number" }, { key: "heroBackgroundUrl", label: "Hero background", type: "media" }, { key: "cvUrl", label: "CV document", type: "media" }, { key: "cvLabel", label: "CV button label" }, { key: "email", label: "Email", type: "url" }, { key: "githubUrl", label: "GitHub URL", type: "url" }, { key: "linkedinUrl", label: "LinkedIn URL", type: "url" }, { key: "primaryButtonLabel", label: "Primary CTA label" }, { key: "primaryButtonHref", label: "Primary CTA destination", type: "url" }, { key: "secondaryButtonLabel", label: "Secondary CTA label" }, { key: "secondaryButtonHref", label: "Secondary CTA destination", type: "url" }, { key: "customSocialLinks", label: "Additional social links", type: "social", help: "One per line: Label | https://example.com" }, ...publicationFields.filter((field) => field.key !== "displayOrder")],
  education: [{ key: "institution", label: "Institution" }, { key: "logoUrl", label: "Institution logo URL", type: "url" }, { key: "degree", label: "Degree" }, { key: "studyProgram", label: "Study program" }, { key: "faculty", label: "Faculty" }, { key: "startDate", label: "Start date", type: "date" }, { key: "graduation", label: "Graduation label" }, { key: "graduationDate", label: "Graduation date", type: "date" }, { key: "gpa", label: "GPA" }, { key: "maximumGpa", label: "Maximum GPA" }, { key: "distinction", label: "Graduation distinction" }, { key: "achievements", label: "Academic achievements", type: "textarea" }, { key: "quote", label: "Academic quote", type: "textarea" }, { key: "description", label: "Description", type: "textarea" }, ...publicationFields],
  experience: [{ key: "organization", label: "Company or institution" }, { key: "logoUrl", label: "Company logo URL", type: "url" }, { key: "position", label: "Job title" }, { key: "department", label: "Department" }, { key: "employmentType", label: "Employment type" }, { key: "location", label: "Location" }, { key: "startDate", label: "Start date", type: "date" }, { key: "endDate", label: "End date", type: "date" }, { key: "isCurrent", label: "Currently working here", type: "checkbox" }, { key: "description", label: "Job description", type: "textarea" }, { key: "responsibilities", label: "Responsibilities", type: "textarea" }, { key: "achievements", label: "Achievements", type: "textarea" }, { key: "competencies", label: "Associated technologies", type: "textarea" }, { key: "relatedProjects", label: "Related projects", type: "textarea" }, { key: "documentationUrl", label: "Supporting documentation URL", type: "url" }, ...publicationFields],
  projects: [{ key: "title", label: "Project name" }, { key: "slug", label: "Slug" }, { key: "category", label: "Category" }, { key: "description", label: "Short description", type: "textarea" }, { key: "detailedDescription", label: "Detailed description", type: "textarea" }, { key: "overview", label: "Project overview", type: "textarea" }, { key: "problem", label: "Problem statement", type: "textarea" }, { key: "solution", label: "Proposed solution", type: "textarea" }, { key: "implementation", label: "Implementation details", type: "textarea" }, { key: "challenges", label: "Challenges", type: "textarea" }, { key: "outcomes", label: "Outcomes", type: "textarea" }, { key: "additionalNotes", label: "Additional notes", type: "textarea" }, { key: "category", label: "Project category" }, { key: "projectType", label: "Project type" }, { key: "stack", label: "Technology stack", type: "textarea", help: "Comma-separated technology names" }, { key: "status", label: "Project status", type: "select", options: projectStatusOptions }, { key: "featured", label: "Featured project", type: "checkbox" }, { key: "flagship", label: "Primary flagship project", type: "checkbox" }, { key: "repositoryUrl", label: "GitHub repository", type: "url" }, { key: "demoUrl", label: "Live demo", type: "url" }, { key: "documentationUrl", label: "Documentation", type: "url" }, { key: "externalUrl", label: "External project URL", type: "url" }, { key: "demoVideoUrl", label: "Demonstration video", type: "url" }, { key: "developmentStart", label: "Development start", type: "date" }, { key: "developmentEnd", label: "Development end", type: "date" }, ...projectPublicationFields],
  lab: [{ key: "title", label: "Experiment name" }, { key: "slug", label: "Slug" }, { key: "description", label: "Description", type: "textarea" }, { key: "technology", label: "Technology" }, { key: "technologyStack", label: "Technology stack", type: "textarea" }, { key: "previewUrl", label: "Preview image URL", type: "url" }, { key: "previewVideoUrl", label: "Preview video URL", type: "url" }, { key: "demoUrl", label: "Demo URL", type: "url" }, { key: "repositoryUrl", label: "Repository URL", type: "url" }, { key: "developmentNotes", label: "Development notes", type: "textarea" }, { key: "status", label: "Experiment status", type: "select", options: projectStatusOptions }, ...projectPublicationFields],
  research: [{ key: "title", label: "Research title" }, { key: "slug", label: "Slug" }, { key: "authors", label: "Authors", type: "textarea", help: "One author per line" }, { key: "year", label: "Publication year", type: "number" }, { key: "publisher", label: "Publisher" }, { key: "venue", label: "Journal or conference" }, { key: "journalConference", label: "Journal or conference details" }, { key: "indexing", label: "Indexing information" }, { key: "abstract", label: "Abstract", type: "textarea" }, { key: "methodology", label: "Research methodology", type: "textarea" }, { key: "keywords", label: "Keywords", type: "textarea", help: "Comma-separated keywords" }, { key: "doi", label: "DOI" }, { key: "publicationUrl", label: "Publication URL", type: "url" }, { key: "pdfUrl", label: "PDF URL", type: "url" }, ...publicationFields],
  organizations: [{ key: "name", label: "Organization" }, { key: "logoUrl", label: "Organization logo URL", type: "url" }, { key: "position", label: "Position" }, { key: "department", label: "Department" }, { key: "startDate", label: "Start date", type: "date" }, { key: "endDate", label: "End date", type: "date" }, { key: "period", label: "Period label" }, { key: "description", label: "Description", type: "textarea" }, { key: "responsibilities", label: "Responsibilities", type: "textarea" }, { key: "achievements", label: "Achievements", type: "textarea" }, { key: "activities", label: "Activity documentation", type: "textarea" }, { key: "associatedSkills", label: "Associated skills", type: "textarea" }, ...publicationFields],
  achievements: [{ key: "title", label: "Achievement title" }, { key: "category", label: "Category" }, { key: "issuer", label: "Issuing institution" }, { key: "date", label: "Achievement date", type: "date" }, { key: "recognitionLevel", label: "Recognition level" }, { key: "description", label: "Description", type: "textarea" }, { key: "evidenceUrl", label: "Evidence URL", type: "url" }, { key: "isAward", label: "Award", type: "checkbox" }, ...publicationFields],
  certifications: [{ key: "title", label: "Certification title" }, { key: "issuer", label: "Issuing organization" }, { key: "organizationLogoUrl", label: "Organization logo URL", type: "url" }, { key: "issueDate", label: "Issue date", type: "date" }, { key: "expirationDate", label: "Expiration date", type: "date" }, { key: "neverExpires", label: "Never expires", type: "checkbox" }, { key: "credentialId", label: "Credential ID" }, { key: "verificationUrl", label: "Verification URL", type: "url" }, { key: "certificatePdfUrl", label: "Certificate PDF URL", type: "url" }, { key: "mediaAssetId", label: "Certificate image", type: "media" }, ...publicationFields],
  gallery: [{ key: "title", label: "Photograph title" }, { key: "mediaAssetId", label: "Photograph", type: "media" }, { key: "eventName", label: "Event name" }, { key: "category", label: "Category" }, { key: "caption", label: "Caption", type: "textarea" }, { key: "description", label: "Description", type: "textarea" }, { key: "eventDate", label: "Event date", type: "date" }, { key: "location", label: "Location" }, { key: "altText", label: "Alternative text" }, { key: "focalPointX", label: "Focal point horizontal", type: "number" }, { key: "focalPointY", label: "Focal point vertical", type: "number" }, { key: "featured", label: "Featured photograph", type: "checkbox" }, ...publicationFields],
  technologies: [{ key: "name", label: "Technology name" }, { key: "slug", label: "Slug" }, { key: "iconSlug", label: "Simple Icons slug", help: "Example: docker, python, postgresql" }, { key: "logoUrl", label: "Custom logo URL", type: "url" }, { key: "category", label: "Category" }, { key: "color", label: "Brand color", type: "color" }, { key: "description", label: "Description", type: "textarea" }, { key: "featured", label: "Featured", type: "checkbox" }, { key: "showInHero", label: "Show in hero marquee", type: "checkbox" }, { key: "showInExpertise", label: "Show in expertise", type: "checkbox" }, ...publicationFields],
  expertise: [{ key: "title", label: "Category name" }, { key: "iconSlug", label: "Category icon slug" }, { key: "description", label: "Description", type: "textarea" }, { key: "competencies", label: "Competency items", type: "textarea", help: "Comma-separated items" }, ...publicationFields],
  sections: [{ key: "key", label: "Internal section identifier" }, { key: "title", label: "Display title" }, { key: "navLabel", label: "Navigation label" }, { key: "subtitle", label: "Subtitle" }, { key: "description", label: "Description", type: "textarea" }, { key: "customContent", label: "Custom section content", type: "textarea", help: "Plain text content for rich text, timeline, cards, gallery, media, statistics, or links templates" }, { key: "layoutType", label: "Template", type: "select", options: ["default", "rich-text", "timeline", "cards", "gallery", "media", "statistics", "links"] }, { key: "enabled", label: "Visible on website", type: "checkbox" }, { key: "navVisible", label: "Show in navigation", type: "checkbox" }, ...publicationFields],
  repositories: [{ key: "repositoryId", label: "Repository ID" }, { key: "repositoryName", label: "Repository name" }, { key: "owner", label: "Owner" }, { key: "branch", label: "Tracked branch" }, { key: "allowSync", label: "Allow synchronization", type: "checkbox" }, { key: "publishCommits", label: "Publish commits", type: "checkbox" }],
  changelog: [{ key: "commitSha", label: "Commit SHA" }, { key: "commitTitle", label: "Original commit title" }, { key: "publicTitle", label: "Public title override" }, { key: "category", label: "Category" }, { key: "commitUrl", label: "Commit URL", type: "url" }, { key: "committedAt", label: "Committed at", type: "date" }, { key: "hidden", label: "Hide from public changelog", type: "checkbox" }, ...publicationFields.filter((field) => field.key === "status")],
  media: [{ key: "publicId", label: "Cloudinary public ID" }, { key: "secureUrl", label: "Secure URL", type: "url" }, { key: "resourceType", label: "Resource type" }, { key: "fileName", label: "File name" }, { key: "mimeType", label: "MIME type" }, { key: "fileSize", label: "File size", type: "number" }, { key: "width", label: "Width", type: "number" }, { key: "height", label: "Height", type: "number" }, { key: "altText", label: "Alternative text" }, { key: "caption", label: "Caption", type: "textarea" }, { key: "folder", label: "Folder" }],
  github: [{ key: "username", label: "GitHub username" }, { key: "contributionYear", label: "Contribution year", type: "number" }, { key: "contributionVisible", label: "Show contribution calendar", type: "checkbox" }, { key: "changelogVisible", label: "Show changelog", type: "checkbox" }, { key: "syncIntervalSeconds", label: "Sync interval seconds", type: "number" }, { key: "status", label: "Sync status" }, { key: "lastSuccessAt", label: "Last successful sync" }, { key: "lastError", label: "Last synchronization error", type: "textarea" }],
  settings: [{ key: "siteTitle", label: "Site title" }, { key: "siteDescription", label: "Site description", type: "textarea" }, { key: "defaultOgImageUrl", label: "Open Graph image URL", type: "url" }, { key: "accentColor", label: "Accent color", type: "color" }, { key: "backgroundColor", label: "Background color", type: "color" }, { key: "surfaceColor", label: "Surface color", type: "color" }, { key: "textColor", label: "Text color", type: "color" }, { key: "mutedColor", label: "Muted text color", type: "color" }, { key: "headingFont", label: "Heading font" }, { key: "bodyFont", label: "Body font" }, { key: "radiusScale", label: "Radius scale", type: "number" }, { key: "sectionSpacing", label: "Section spacing", type: "number" }, { key: "containerWidth", label: "Container width", type: "number" }, { key: "navBehavior", label: "Navigation behavior" }, { key: "motionPreference", label: "Motion preference" }, { key: "analyticsEnabled", label: "Analytics enabled", type: "checkbox" }, { key: "publicSyncEnabled", label: "Public sync enabled", type: "checkbox" }],
};
const resourceLabels: Record<string, string> = { profile: "Profile & Hero", education: "Academic Background", experience: "Professional Experience", projects: "Projects", lab: "Project Lab", repositories: "GitHub repositories", changelog: "Project changelog", research: "Research & Publications", organizations: "Organizations & Leadership", achievements: "Achievements", certifications: "Certifications", gallery: "Professional Gallery", technologies: "Technologies & Skills", expertise: "Expertise & Toolbox", sections: "Section Management", media: "Media Library", github: "GitHub Integration", settings: "Website Settings" };

function displayValue(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value == null ? "" : String(value);
}

function formValue(field: Field, value: unknown) {
  if (field.type === "social" && Array.isArray(value)) return value.map((item) => `${String((item as Record<string, unknown>).label ?? "")} | ${String((item as Record<string, unknown>).url ?? "")}`).join("\n");
  if (field.key === "authors" && Array.isArray(value)) return value.join("\n");
  if (Array.isArray(value)) return value.join(", ");
  if (field.type === "date" && value) return new Date(String(value)).toISOString().slice(0, 10);
  return displayValue(value);
}

function serializeField(field: Field, value: string) {
  if (field.type === "checkbox") return value === "true";
  if (field.type === "number") return value === "" ? undefined : Number(value);
  if (field.type === "date") return value || undefined;
  if (field.key === "stack" || field.key === "technologyStack" || field.key === "competencies" || field.key === "keywords" || field.key === "associatedSkills") return value.split(",").map((item) => item.trim()).filter(Boolean);
  if (field.key === "authors") return value.split("\n").map((item) => item.trim()).filter(Boolean);
  if (field.type === "social") return value.split("\n").map((line) => { const [label, url] = line.split("|").map((part) => part.trim()); return label && url ? { label, url } : null; }).filter(Boolean);
  return value;
}

function recordTitle(record: RecordValue) {
  return displayValue(record.title ?? record.name ?? record.fullName ?? record.institution ?? record.organization ?? record.publicId ?? record.siteTitle ?? "Untitled record");
}

export function AdminWorkbench({ initialResource = "profile", showModuleNav = true }: { initialResource?: string; showModuleNav?: boolean }) {
  const [resource, setResource] = useState(initialResource);
  const [records, setRecords] = useState<RecordValue[]>([]);
  const [selected, setSelected] = useState<RecordValue | null>(null);
  const [form, setForm] = useState<Record<string, string>>({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC", enabled: "true", navVisible: "true", showInHero: "true", showInExpertise: "true" });
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Select a record or create a new draft.");
  const [loading, setLoading] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [mediaOptions, setMediaOptions] = useState<RecordValue[]>([]);
  const fields = resourceFields[resource] ?? [];

  const loadResource = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/content/${resource}`, { signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to load this module.");
      const nextRecords = Array.isArray(data) ? data : data ? [data] : [];
      setRecords(nextRecords);
      setSelected(null);
      setForm({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC", enabled: "true", navVisible: "true", showInHero: "true", showInExpertise: "true" });
      setMessage(nextRecords.length ? "Select a record to edit. Published records save as private drafts." : "No records yet. Create the first draft.");
    } catch (error) {
      if (!signal?.aborted) setMessage(error instanceof Error ? error.message : "Unable to load this module.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadResource(controller.signal), 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [loadResource]);

  useEffect(() => {
    if (resource !== "profile" && resource !== "gallery" && resource !== "certifications") return;
    fetch("/api/admin/content/media").then((response) => response.json()).then((data) => setMediaOptions(Array.isArray(data) ? data : [])).catch(() => setMediaOptions([]));
  }, [resource]);

  const filteredRecords = useMemo(() => records.filter((record) => JSON.stringify(record).toLowerCase().includes(query.toLowerCase())), [records, query]);
  const startNew = () => { setSelected(null); setForm({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC", enabled: "true", navVisible: "true", showInHero: "true", showInExpertise: "true" }); setMessage("Draft ready. Complete the labeled fields before saving."); };
  const editRecord = (record: RecordValue) => { setSelected(record); setForm(Object.fromEntries(fields.map((field) => [field.key, formValue(field, record[field.key])] as const))); setMessage(record._draft ? "Editing a saved draft." : "Editing published content. Save Draft keeps the public version unchanged."); };
  const saveRecord = async () => {
    setLoading(true);
    const payload: Record<string, unknown> = {};
    for (const field of fields) { const value = serializeField(field, form[field.key] ?? ""); if (value !== undefined) payload[field.key] = value; }
    const response = await fetch(`/api/admin/content/${resource}`, { method: selected?.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(selected?.id ? { ...payload, id: selected.id } : payload) });
    const data = await response.json().catch(() => null);
    if (!response.ok) { setMessage(data?.error ?? "The record could not be saved."); setLoading(false); return; }
    setRecords((current) => selected?.id ? current.map((record) => record.id === selected.id ? data : record) : [data, ...current]);
    setSelected(data); setMessage("Saved. Publish when the content is ready for visitors."); setLoading(false);
  };
  const deleteRecord = async () => {
    if (!selected?.id || !window.confirm("Delete this record? Shared media cannot be deleted while it is referenced.")) return;
    setLoading(true);
    const response = await fetch(`/api/admin/content/${resource}?id=${selected.id}`, { method: "DELETE" });
    const data = await response.json().catch(() => null);
    if (response.ok) { setRecords((current) => current.filter((record) => record.id !== selected.id)); setSelected(null); startNew(); setMessage("Record deleted."); } else setMessage(data?.error ?? "The record could not be deleted.");
    setLoading(false);
  };
  const changePublication = async (status: "PUBLISHED" | "DRAFT" | "ARCHIVED") => {
    if (!selected?.id) return;
    setLoading(true);
    const response = await fetch("/api/admin/editor/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource, recordId: selected.id, action: status.toLowerCase() }) });
    const data = await response.json().catch(() => null);
    setMessage(response.ok ? `${status === "PUBLISHED" ? "Published" : status === "ARCHIVED" ? "Archived" : "Unpublished"}.` : data?.error ?? "Publication update failed.");
    if (response.ok) { setSelected(data); setRecords((current) => current.map((record) => record.id === selected.id ? data : record)); }
    setLoading(false);
  };
  const reorder = async (fromId: string, toId: string) => {
    const fromIndex = records.findIndex((record) => record.id === fromId); const toIndex = records.findIndex((record) => record.id === toId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const next = [...records]; const [moved] = next.splice(fromIndex, 1); next.splice(toIndex, 0, moved);
    setRecords(next); setMessage("Order changed locally. Saving display order...");
    await Promise.all(next.map((record, index) => fetch(`/api/admin/content/${resource}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: record.id, displayOrder: index }) })));
    setMessage("Display order saved.");
  };
  const uploadMedia = async (files: FileList | null) => {
    if (!files?.length) return;
    setLoading(true); setMessage("Uploading to Cloudinary...");
    try {
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) throw new Error(`${file.name} exceeds the 10 MB limit.`);
        if (!file.type.startsWith("image/") && file.type !== "application/pdf" && file.type !== "video/mp4") throw new Error(`${file.name} is not an accepted image, PDF, or MP4.`);
        const signing = await fetch("/api/admin/media/sign", { method: "POST" }); const signed = await signing.json();
        if (!signing.ok) throw new Error(signed.error ?? "Cloudinary is not configured.");
        const body = new FormData(); body.append("file", file); body.append("api_key", signed.apiKey); body.append("timestamp", String(signed.timestamp)); body.append("folder", signed.folder); body.append("signature", signed.signature);
        const uploadedResponse = await fetch(`https://api.cloudinary.com/v1_1/${signed.cloudName}/auto/upload`, { method: "POST", body }); const uploaded = await uploadedResponse.json();
        if (!uploadedResponse.ok) throw new Error(uploaded.error?.message ?? "Cloudinary rejected the upload.");
        const saved = await fetch("/api/admin/content/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId: uploaded.public_id, secureUrl: uploaded.secure_url, resourceType: uploaded.resource_type, width: uploaded.width, height: uploaded.height, altText: file.name, fileName: file.name, fileSize: file.size, mimeType: file.type, folder: signed.folder }) });
        if (!saved.ok) throw new Error((await saved.json()).error ?? "The media record could not be saved.");
      }
      await loadResource(); setMessage("Upload complete and media records saved.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Upload failed."); }
    setLoading(false);
  };

  const syncGitHub = async () => {
    setLoading(true);
    const response = await fetch("/api/admin/github/sync", { method: "POST" });
    const data = await response.json().catch(() => null);
    setMessage(response.ok ? `GitHub synchronized: ${data.imported ?? 0} commits imported.` : data?.error ?? "GitHub synchronization failed.");
    await loadResource();
    setLoading(false);
  };
  return <section className="admin-workbench" aria-label="Content editor">
    <div className="admin-workbench-toolbar"><div><span className="mono">CONTENT MODULES</span><h2>{resourceLabels[resource] ?? "Content"}</h2><p>Draft changes stay private until published.</p></div><div className="admin-inline-actions">{resource === "github" ? <button className="admin-button admin-button-quiet" onClick={() => void syncGitHub()} disabled={loading}>Synchronize now</button> : null}<label className="admin-search"><span className="sr-only">Search records</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" /></label></div></div>
    <div className={`admin-workbench-layout ${showModuleNav ? "" : "without-module-nav"}`}>
      {showModuleNav ? <nav className="admin-module-list" aria-label="Content modules">{Object.keys(resourceLabels).map((key) => <button className={resource === key ? "is-active" : ""} key={key} onClick={() => setResource(key)}>{resourceLabels[key]}</button>)}</nav> : null}
      <div className="admin-record-area"><div className="admin-record-header"><div><span className="mono">{resourceLabels[resource]}</span><strong>{filteredRecords.length} records</strong></div><div className="admin-inline-actions"><button className="admin-button" onClick={startNew}>New record</button>{resource === "media" ? <label className="admin-button admin-button-quiet">Upload files<input className="sr-only" type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf,video/mp4" onChange={(event) => void uploadMedia(event.target.files)} /></label> : null}</div></div>{loading ? <div className="admin-loading">Working...</div> : <div className="admin-record-list">{filteredRecords.map((record) => <div className={`admin-record ${selected?.id === record.id ? "is-selected" : ""}`} key={String(record.id)} draggable onDragStart={() => setDraggedId(String(record.id))} onDragOver={(event) => event.preventDefault()} onDrop={() => { if (draggedId) void reorder(draggedId, String(record.id)); setDraggedId(null); }}><button onClick={() => editRecord(record)}><span>{recordTitle(record)}</span><small>{displayValue(record.status ?? record.publication ?? "Draft")}{record._draft ? " / draft" : ""}</small></button><span className="admin-drag-handle" aria-label="Drag to reorder">::</span></div>)}{filteredRecords.length === 0 ? <div className="admin-record-empty">No records in this module.</div> : null}</div>}<p className="admin-message" role="status">{message}</p></div>
      <div className="admin-editor"><div className="admin-record-header"><div><span className="mono">{selected?.id ? "EDIT RECORD" : "NEW RECORD"}</span><strong>{resourceLabels[resource]}</strong></div>{selected?.id ? <button className="admin-delete" onClick={deleteRecord}>Delete</button> : null}</div><div className="admin-form-grid">{fields.map((field) => <label key={field.key}><span>{field.label}</span>{field.help ? <small>{field.help}</small> : null}{field.type === "textarea" || field.type === "social" ? <textarea value={form[field.key] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} rows={field.type === "social" ? 3 : 4} /> : field.type === "select" ? <select value={form[field.key] ?? field.options?.[0] ?? "DRAFT"} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}>{(field.options ?? publicationOptions).map((option) => <option value={option} key={option}>{option}</option>)}</select> : field.type === "checkbox" ? <input type="checkbox" checked={form[field.key] === "true"} onChange={(event) => setForm((current) => ({ ...current, [field.key]: String(event.target.checked) }))} /> : field.type === "media" ? <select value={form[field.key] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}><option value="">Select uploaded media</option>{mediaOptions.map((media) => <option value={resource === "profile" ? String(media.secureUrl) : String(media.id)} key={String(media.id)}>{recordTitle(media)}</option>)}</select> : <input type={field.type === "number" ? "number" : field.type === "date" ? "date" : field.type === "color" ? "color" : "text"} value={form[field.key] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} />}</label>)}</div><div className="admin-editor-actions"><button className="admin-button admin-save" onClick={() => void saveRecord()} disabled={loading}>Save Draft</button><button className="admin-button admin-publish" onClick={() => void changePublication("PUBLISHED")} disabled={loading || !selected?.id}>Publish</button>{selected?.id ? <><button className="admin-button admin-button-quiet" onClick={() => void changePublication("DRAFT")} disabled={loading}>Unpublish</button><button className="admin-button admin-button-quiet" onClick={() => void changePublication("ARCHIVED")} disabled={loading}>Archive</button></> : null}</div></div>
    </div>
  </section>;
}
