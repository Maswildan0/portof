"use client";

import { useState } from "react";
import PortfolioShell from "@/components/portfolio-shell";
import type { PublicPortfolio } from "@/lib/public-portfolio";

export function AdminVisualEditor({ initialPortfolio }: { initialPortfolio: PublicPortfolio }) {
  const [draft, setDraft] = useState(initialPortfolio);
  const [selectedKey, setSelectedKey] = useState("about");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [message, setMessage] = useState("Draft preview uses the current published records until you save a change.");
  const selectedSection = draft.sections.find((section) => section.key === selectedKey);
  const updateProfile = (key: "heading" | "description" | "tagline", value: string) => setDraft((current) => current.profile ? ({ ...current, profile: { ...current.profile, [key]: value } }) : current);
  const updateSection = (key: "title" | "description", value: string) => setDraft((current) => ({ ...current, sections: current.sections.map((section) => section.key === selectedKey ? { ...section, [key]: value } : section) }));
  const moveSection = (direction: -1 | 1) => setDraft((current) => { const sections = [...current.sections].sort((a, b) => a.displayOrder - b.displayOrder); const index = sections.findIndex((section) => section.key === selectedKey); const next = index + direction; if (index < 0 || next < 0 || next >= sections.length) return current; [sections[index], sections[next]] = [sections[next], sections[index]]; return { ...current, sections: sections.map((section, position) => ({ ...section, displayOrder: position })) }; });
  const saveDraft = async () => {
    const resource = selectedKey === "about" ? "profile" : "sections";
    const record = selectedKey === "about" ? draft.profile : selectedSection;
    if (!record) return;
    const response = await fetch("/api/admin/editor/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource, recordId: record.id, payload: record }) });
    setMessage(response.ok ? "Draft saved. It is not public until published." : "Draft could not be saved.");
  };
  const publishChanges = async () => {
    const resource = selectedKey === "about" ? "profile" : "sections";
    const record = selectedKey === "about" ? draft.profile : selectedSection;
    if (!record) return;
    const draftResponse = await fetch("/api/admin/editor/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource, recordId: record.id, payload: record }) });
    if (!draftResponse.ok) { setMessage("Draft could not be prepared for publication."); return; }
    const response = await fetch("/api/admin/editor/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource, recordId: record.id }) });
    setMessage(response.ok ? "Published. Refresh the public website to see the change." : "Publication failed.");
  };

  return <main className="visual-editor"><header className="visual-editor-toolbar"><div><span className="mono">WEBSITE EDITOR</span><strong>Draft composition</strong></div><div className="viewport-controls">{(["desktop", "tablet", "mobile"] as const).map((mode) => <button className={viewport === mode ? "is-active" : ""} key={mode} onClick={() => setViewport(mode)}>{mode}</button>)}</div><div className="editor-actions"><button className="admin-button admin-button-quiet" onClick={saveDraft}>Save Draft</button><button className="admin-button" onClick={publishChanges}>Publish Changes</button></div></header><div className="visual-editor-grid"><aside className="editor-sections"><span className="mono">SECTIONS</span>{[...draft.sections].sort((a, b) => a.displayOrder - b.displayOrder).map((section) => <button className={selectedKey === section.key ? "is-active" : ""} key={section.key} onClick={() => setSelectedKey(section.key)}><span>{String(section.displayOrder + 1).padStart(2, "0")}</span>{section.title}</button>)}</aside><div className={`editor-preview ${viewport}`}><div className="preview-label">LIVE PREVIEW / {viewport}</div><PortfolioShell portfolio={draft} /></div><aside className="editor-properties"><span className="mono">PROPERTIES</span><h2>{selectedKey === "about" ? "Hero & Profile" : selectedSection?.title ?? "Section"}</h2>{selectedKey === "about" && draft.profile ? <div className="property-form"><label>Heading<input value={draft.profile.heading ?? ""} onChange={(event) => updateProfile("heading", event.target.value)} /></label><label>Tagline<input value={draft.profile.tagline} onChange={(event) => updateProfile("tagline", event.target.value)} /></label><label>Description<textarea value={draft.profile.description} onChange={(event) => updateProfile("description", event.target.value)} /></label></div> : selectedSection ? <div className="property-form"><label>Section title<input value={selectedSection.title} onChange={(event) => updateSection("title", event.target.value)} /></label><label>Description<textarea value={selectedSection.description ?? ""} onChange={(event) => updateSection("description", event.target.value)} /></label><div className="property-actions"><button className="admin-button admin-button-quiet" onClick={() => moveSection(-1)}>Move up</button><button className="admin-button admin-button-quiet" onClick={() => moveSection(1)}>Move down</button></div></div> : null}<p className="editor-message">{message}</p></aside></div></main>;
}
