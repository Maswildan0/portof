"use client";

import { useEffect, useMemo, useState } from "react";

const resourceFields: Record<string, { key: string; label: string; type?: "textarea" | "select" | "number" }[]> = {
  profile: [{ key: "fullName", label: "Full name" }, { key: "professionalId", label: "Professional identity" }, { key: "tagline", label: "Tagline" }, { key: "description", label: "Description", type: "textarea" }, { key: "email", label: "Email" }, { key: "githubUrl", label: "GitHub URL" }, { key: "linkedinUrl", label: "LinkedIn URL" }, { key: "status", label: "Publication", type: "select" }],
  education: [{ key: "institution", label: "Institution" }, { key: "degree", label: "Degree" }, { key: "graduation", label: "Graduation" }, { key: "gpa", label: "GPA" }, { key: "distinction", label: "Distinction" }, { key: "status", label: "Publication", type: "select" }, { key: "displayOrder", label: "Display order", type: "number" }],
  experience: [{ key: "organization", label: "Organization" }, { key: "position", label: "Position" }, { key: "department", label: "Department" }, { key: "employmentType", label: "Employment type" }, { key: "responsibilities", label: "Responsibilities", type: "textarea" }, { key: "status", label: "Publication", type: "select" }, { key: "displayOrder", label: "Display order", type: "number" }],
  projects: [{ key: "title", label: "Project title" }, { key: "slug", label: "Slug" }, { key: "category", label: "Category" }, { key: "description", label: "Description", type: "textarea" }, { key: "stack", label: "Technology stack, comma separated" }, { key: "status", label: "Project status", type: "select" }, { key: "publication", label: "Publication", type: "select" }, { key: "displayOrder", label: "Display order", type: "number" }],
  lab: [{ key: "title", label: "Experiment title" }, { key: "slug", label: "Slug" }, { key: "description", label: "Description", type: "textarea" }, { key: "technology", label: "Technology" }, { key: "status", label: "Status", type: "select" }, { key: "publication", label: "Publication", type: "select" }],
  repositories: [{ key: "repositoryId", label: "Repository id" }, { key: "repositoryName", label: "Repository name" }, { key: "owner", label: "Owner" }, { key: "branch", label: "Branch" }, { key: "allowSync", label: "Allow synchronization" }, { key: "publishCommits", label: "Publish commits" }],
  changelog: [{ key: "commitSha", label: "Commit SHA" }, { key: "commitTitle", label: "Commit title" }, { key: "publicTitle", label: "Public title" }, { key: "category", label: "Category" }, { key: "status", label: "Publication", type: "select" }],
  research: [{ key: "title", label: "Research title" }, { key: "slug", label: "Slug" }, { key: "year", label: "Year", type: "number" }, { key: "venue", label: "Journal or conference" }, { key: "abstract", label: "Abstract", type: "textarea" }, { key: "publicationUrl", label: "Publication URL" }, { key: "status", label: "Publication", type: "select" }],
  organizations: [{ key: "name", label: "Organization" }, { key: "position", label: "Position" }, { key: "period", label: "Period" }, { key: "responsibilities", label: "Responsibilities", type: "textarea" }, { key: "status", label: "Publication", type: "select" }],
  achievements: [{ key: "title", label: "Achievement" }, { key: "issuer", label: "Issuing institution" }, { key: "date", label: "Date" }, { key: "category", label: "Category" }, { key: "description", label: "Description", type: "textarea" }, { key: "status", label: "Publication", type: "select" }],
  certifications: [{ key: "title", label: "Certification" }, { key: "issuer", label: "Issuer" }, { key: "issueDate", label: "Issue date" }, { key: "expirationDate", label: "Expiration date" }, { key: "verificationUrl", label: "Verification URL" }, { key: "status", label: "Publication", type: "select" }],
  gallery: [{ key: "title", label: "Title" }, { key: "category", label: "Category" }, { key: "eventDate", label: "Date" }, { key: "caption", label: "Caption", type: "textarea" }, { key: "mediaAssetId", label: "Media asset id" }, { key: "status", label: "Publication", type: "select" }],
  technologies: [{ key: "name", label: "Technology" }, { key: "slug", label: "Slug" }, { key: "iconSlug", label: "Simple Icons slug" }, { key: "description", label: "Description" }, { key: "status", label: "Publication", type: "select" }, { key: "displayOrder", label: "Display order", type: "number" }],
  expertise: [{ key: "title", label: "Category" }, { key: "description", label: "Description", type: "textarea" }, { key: "competencies", label: "Competencies, comma separated" }, { key: "status", label: "Publication", type: "select" }],
  sections: [{ key: "key", label: "Section key" }, { key: "title", label: "Title" }, { key: "description", label: "Description", type: "textarea" }, { key: "enabled", label: "Enabled" }, { key: "displayOrder", label: "Display order", type: "number" }],
  media: [{ key: "publicId", label: "Cloudinary public id" }, { key: "secureUrl", label: "Secure URL" }, { key: "resourceType", label: "Resource type" }, { key: "altText", label: "Alt text" }, { key: "caption", label: "Caption" }, { key: "folder", label: "Folder" }],
  settings: [{ key: "siteTitle", label: "Site title" }, { key: "siteDescription", label: "Site description", type: "textarea" }, { key: "defaultOgImageUrl", label: "Open Graph image URL" }, { key: "publicSyncEnabled", label: "Public sync enabled" }],
};

const resourceLabels: Record<string, string> = { profile: "Profile", education: "Education", experience: "Experience", projects: "Projects", lab: "Project Lab", repositories: "GitHub repositories", changelog: "Changelog", research: "Research", organizations: "Organizations", achievements: "Achievements", certifications: "Certifications", gallery: "Gallery", technologies: "Technologies", expertise: "Expertise", sections: "Sections", media: "Media library", settings: "Website settings" };

function displayValue(value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value == null ? "" : String(value);
}

function formValue(resource: string, key: string, value: unknown) {
  if (["stack", "competencies", "authors", "keywords"].includes(key) && Array.isArray(value)) return value.join(", ");
  return displayValue(value);
}

function serialize(resource: string, source: Record<string, string>) {
  const payload: Record<string, unknown> = { ...source };
  for (const key of ["displayOrder", "year"]) if (payload[key] !== undefined && payload[key] !== "") payload[key] = Number(payload[key]);
  for (const key of ["enabled", "allowSync", "publishCommits", "publicSyncEnabled"]) if (key in payload) payload[key] = payload[key] === "true";
  for (const key of ["stack", "competencies", "authors", "keywords"]) if (key in source) payload[key] = source[key].split(",").map((value: string) => value.trim()).filter(Boolean);
  if (resource === "projects" && !payload.status) payload.status = "CONCEPT";
  return payload;
}

export function AdminWorkbench() {
  const [resource, setResource] = useState("profile");
  const [records, setRecords] = useState<Record<string, unknown>[]>([]);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  const [form, setForm] = useState<Record<string, string>>({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC" });
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Select a module to begin.");
  const [loading, setLoading] = useState(false);
  const fields = resourceFields[resource];

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/content/${resource}`, { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error("Sign in with the configured administrator account to manage content.");
      const data = await response.json();
      setRecords(Array.isArray(data) ? data : data ? [data] : []);
      setSelected(null);
      setForm({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC" });
      setMessage("Changes remain private until published.");
    }).catch((error) => { if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : "Unable to load this module."); }).finally(() => setLoading(false));
    return () => controller.abort();
  }, [resource]);

  const filteredRecords = useMemo(() => records.filter((record) => JSON.stringify(record).toLowerCase().includes(query.toLowerCase())), [records, query]);
  const startNew = () => { setSelected(null); setForm({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC" }); setMessage("Draft ready. Complete the fields before saving."); };
  const editRecord = (record: Record<string, unknown>) => { setSelected(record); setForm(Object.fromEntries(fields.map((field) => [field.key, formValue(resource, field.key, record[field.key])] as const))); setMessage("Editing a draft record."); };
  const saveRecord = async () => {
    setLoading(true);
    const payload = serialize(resource, form);
    const response = await fetch(`/api/admin/content/${resource}`, { method: selected?.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(selected?.id ? { ...payload, id: selected.id } : payload) });
    if (!response.ok) { setMessage("The record could not be saved. Check required fields and database status."); setLoading(false); return; }
    const saved = await response.json();
    setRecords((current) => selected?.id ? current.map((record) => record.id === selected.id ? saved : record) : [saved, ...current]);
    setSelected(saved); setMessage("Saved. Publication status controls visibility."); setLoading(false);
  };
  const deleteRecord = async () => {
    if (!selected?.id || !window.confirm("Delete this record? This action cannot be undone.")) return;
    setLoading(true);
    const response = await fetch(`/api/admin/content/${resource}?id=${selected.id}`, { method: "DELETE" });
    if (response.ok) { setRecords((current) => current.filter((record) => record.id !== selected.id)); setSelected(null); setForm({ status: "DRAFT", publication: "DRAFT", visibility: "PUBLIC" }); setMessage("Record deleted."); } else setMessage("The record could not be deleted.");
    setLoading(false);
  };

  return <section className="admin-workbench" aria-label="Content editor"><div className="admin-workbench-toolbar"><div><span className="mono">CONTENT MODULES</span><h2>Manage records</h2></div><label className="admin-search"><span className="sr-only">Search records</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records" /></label></div><div className="admin-workbench-layout"><nav className="admin-module-list" aria-label="Content modules">{Object.keys(resourceLabels).map((key) => <button className={resource === key ? "is-active" : ""} key={key} onClick={() => setResource(key)}>{resourceLabels[key]}</button>)}</nav><div className="admin-record-area"><div className="admin-record-header"><div><span className="mono">{resourceLabels[resource]}</span><strong>{filteredRecords.length} records</strong></div><button className="admin-button" onClick={startNew}>New record</button></div>{loading ? <div className="admin-loading">Loading module...</div> : <div className="admin-record-list">{filteredRecords.map((record) => <button className={`admin-record ${selected?.id === record.id ? "is-selected" : ""}`} key={String(record.id)} onClick={() => editRecord(record)}><span>{displayValue(record.title ?? record.name ?? record.fullName ?? record.institution ?? record.organization ?? record.siteTitle ?? "Untitled record")}</span><small>{displayValue(record.status ?? record.publication ?? "Draft")}</small></button>)}{filteredRecords.length === 0 ? <div className="admin-record-empty">No records in this module.</div> : null}</div>}<p className="admin-message">{message}</p></div><div className="admin-editor"><div className="admin-record-header"><div><span className="mono">{selected?.id ? "EDIT RECORD" : "NEW RECORD"}</span><strong>{resourceLabels[resource]}</strong></div>{selected?.id ? <button className="admin-delete" onClick={deleteRecord}>Delete</button> : null}</div><div className="admin-form-grid">{fields.map((field) => <label key={field.key}><span>{field.label}</span>{field.type === "textarea" ? <textarea value={form[field.key] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} rows={3} /> : field.type === "select" ? <select value={form[field.key] ?? "DRAFT"} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select> : <input type={field.type === "number" ? "number" : "text"} value={form[field.key] ?? ""} onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))} />}</label>)}</div><button className="admin-button admin-save" onClick={saveRecord} disabled={loading}>Save record</button></div></div></section>;
}
