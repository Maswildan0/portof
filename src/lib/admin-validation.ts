type FieldDefinition = {
  allowed: string[];
  required: string[];
  arrays?: string[];
  numbers?: string[];
  booleans?: string[];
  dates?: string[];
  urls?: string[];
  json?: string[];
};

const commonPublication = ["status", "visibility", "displayOrder"];

const fields: Record<string, FieldDefinition> = {
  profile: { allowed: ["fullName", "displayName", "brandName", "professionalId", "heading", "subheading", "tagline", "description", "professionalDescription", "location", "currentWorkplace", "currentPosition", "currentStatus", "availability", "personalQuote", "portraitUrl", "portraitAltText", "portraitPositionX", "portraitPositionY", "portraitScale", "heroBackgroundUrl", "cvUrl", "cvLabel", "email", "contactHeading", "contactDescription", "linkedinUrl", "githubUrl", "customSocialLinks", "primaryButtonLabel", "primaryButtonHref", "secondaryButtonLabel", "secondaryButtonHref", "status", "visibility"], required: ["fullName", "professionalId", "tagline", "description"], numbers: ["portraitPositionX", "portraitPositionY", "portraitScale"], urls: ["portraitUrl", "heroBackgroundUrl", "cvUrl", "linkedinUrl", "githubUrl", "primaryButtonHref", "secondaryButtonHref"], json: ["customSocialLinks"] },
  education: { allowed: ["institution", "degree", "studyProgram", "faculty", "startDate", "graduation", "graduationDate", "gpa", "maximumGpa", "distinction", "achievements", "quote", "logoUrl", "description", ...commonPublication], required: ["institution", "degree"], numbers: ["displayOrder"], dates: ["startDate", "graduationDate"], urls: ["logoUrl"] },
  experience: { allowed: ["organization", "position", "department", "employmentType", "location", "startDate", "endDate", "isCurrent", "logoUrl", "description", "responsibilities", "achievements", "competencies", "relatedProjects", "documentationUrl", ...commonPublication], required: ["organization", "position"], numbers: ["displayOrder"], booleans: ["isCurrent"], dates: ["startDate", "endDate"], urls: ["logoUrl", "documentationUrl"] },
  projects: { allowed: ["title", "slug", "category", "description", "detailedDescription", "overview", "problem", "solution", "implementation", "challenges", "outcomes", "additionalNotes", "projectType", "stack", "status", "featured", "flagship", "repositoryUrl", "demoUrl", "documentationUrl", "externalUrl", "demoVideoUrl", "developmentStart", "developmentEnd", "lastUpdated", "displayOrder", "publication", "visibility"], required: ["title", "slug", "description", "stack"], arrays: ["stack"], numbers: ["displayOrder"], booleans: ["featured", "flagship"], dates: ["developmentStart", "developmentEnd", "lastUpdated"], urls: ["repositoryUrl", "demoUrl", "documentationUrl", "externalUrl", "demoVideoUrl"] },
  lab: { allowed: ["title", "slug", "description", "technology", "technologyStack", "demoUrl", "repositoryUrl", "previewUrl", "previewVideoUrl", "developmentNotes", "status", "displayOrder", "publication", "visibility"], required: ["title", "slug", "description"], arrays: ["technologyStack"], numbers: ["displayOrder"], urls: ["demoUrl", "repositoryUrl", "previewUrl", "previewVideoUrl"] },
  repositories: { allowed: ["projectId", "repositoryId", "repositoryName", "owner", "branch", "allowSync", "publishCommits"], required: ["repositoryId", "repositoryName", "owner", "branch"], booleans: ["allowSync", "publishCommits"] },
  changelog: { allowed: ["repositoryId", "commitSha", "commitTitle", "publicTitle", "category", "commitUrl", "committedAt", "hidden", "status"], required: ["commitSha", "commitTitle", "committedAt"], booleans: ["hidden"], dates: ["committedAt"], urls: ["commitUrl"] },
  research: { allowed: ["title", "slug", "year", "authors", "publisher", "venue", "journalConference", "indexing", "doi", "abstract", "methodology", "keywords", "publicationUrl", "pdfUrl", "supportingImages", "status", "visibility", "displayOrder"], required: ["title", "slug"], arrays: ["authors", "keywords"], numbers: ["year", "displayOrder"], urls: ["publicationUrl", "pdfUrl"], json: ["supportingImages"] },
  organizations: { allowed: ["name", "position", "department", "startDate", "endDate", "period", "logoUrl", "description", "responsibilities", "activities", "achievements", "documentation", "associatedSkills", "status", "visibility", "displayOrder"], required: ["name"], arrays: ["associatedSkills"], numbers: ["displayOrder"], dates: ["startDate", "endDate"], urls: ["logoUrl"] },
  achievements: { allowed: ["title", "issuer", "date", "category", "description", "recognitionLevel", "evidenceUrl", "supportingDocuments", "isAward", "status", "visibility", "displayOrder"], required: ["title"], booleans: ["isAward"], dates: ["date"], numbers: ["displayOrder"], urls: ["evidenceUrl"], json: ["supportingDocuments"] },
  certifications: { allowed: ["title", "issuer", "organizationLogoUrl", "issueDate", "expirationDate", "neverExpires", "credentialId", "verificationUrl", "certificatePdfUrl", "mediaAssetId", "status", "visibility", "displayOrder"], required: ["title", "issuer"], booleans: ["neverExpires"], dates: ["issueDate", "expirationDate"], numbers: ["displayOrder"], urls: ["organizationLogoUrl", "verificationUrl", "certificatePdfUrl"] },
  gallery: { allowed: ["title", "category", "eventName", "eventDate", "caption", "description", "location", "altText", "focalPointX", "focalPointY", "featured", "mediaAssetId", "status", "visibility", "displayOrder"], required: ["title", "mediaAssetId", "altText"], booleans: ["featured"], dates: ["eventDate"], numbers: ["focalPointX", "focalPointY", "displayOrder"] },
  technologies: { allowed: ["name", "slug", "iconSlug", "logoUrl", "category", "color", "description", "featured", "showInHero", "showInExpertise", "status", "visibility", "displayOrder"], required: ["name", "slug"], booleans: ["featured", "showInHero", "showInExpertise"], numbers: ["displayOrder"], urls: ["logoUrl"] },
  expertise: { allowed: ["title", "iconSlug", "description", "competencies", "displayOrder", "status", "visibility"], required: ["title", "competencies"], arrays: ["competencies"], numbers: ["displayOrder"] },
  sections: { allowed: ["key", "title", "navLabel", "subtitle", "description", "layoutType", "customContent", "enabled", "navVisible", "displayOrder", "status", "visibility"], required: ["key", "title"], booleans: ["enabled", "navVisible"], numbers: ["displayOrder"] },
  media: { allowed: ["publicId", "secureUrl", "resourceType", "width", "height", "altText", "caption", "fileName", "fileSize", "mimeType", "folder", "uploadedById"], required: ["publicId", "secureUrl", "resourceType", "altText"], numbers: ["width", "height", "fileSize"], urls: ["secureUrl"] },
  github: { allowed: ["username", "status", "contributionVisible", "changelogVisible", "syncIntervalSeconds", "contributionYear", "lastStartedAt", "lastSuccessAt", "lastErrorAt", "lastError"], required: [], numbers: ["syncIntervalSeconds", "contributionYear"], booleans: ["contributionVisible", "changelogVisible"], dates: ["lastStartedAt", "lastSuccessAt", "lastErrorAt"] },
  settings: { allowed: ["siteTitle", "siteDescription", "defaultOgImageUrl", "accentColor", "backgroundColor", "surfaceColor", "textColor", "mutedColor", "headingFont", "bodyFont", "radiusScale", "sectionSpacing", "containerWidth", "navBehavior", "motionPreference", "analyticsEnabled", "publicSyncEnabled"], required: ["siteTitle", "siteDescription"], numbers: ["radiusScale", "sectionSpacing", "containerWidth"], booleans: ["analyticsEnabled", "publicSyncEnabled"], urls: ["defaultOgImageUrl"] },
};

const publicationStatuses: Record<string, true> = { DRAFT: true, PUBLISHED: true, ARCHIVED: true };
const visibilityStatuses: Record<string, true> = { PUBLIC: true, PRIVATE: true };
const projectStatuses: Record<string, true> = { CONCEPT: true, IN_DEVELOPMENT: true, EXPERIMENTAL: true, COMPLETED: true, ARCHIVED: true };

function isSafeUrl(value: unknown) {
  if (typeof value !== "string" || value.length > 2048) return false;
  if (value.startsWith("#") || value.startsWith("/") || value.startsWith("mailto:") || value.startsWith("tel:")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateAdminPayload(resource: string, body: unknown, partial = false) {
  const definition = fields[resource];
  if (!definition) return { ok: false as const, error: "Unknown resource." };
  if (!body || Array.isArray(body) || typeof body !== "object") return { ok: false as const, error: "Request body must be an object." };
  const input = body as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const key of definition.allowed) if (key in input) data[key] = input[key];
  if (!partial) for (const key of definition.required) if (data[key] === undefined || data[key] === null || data[key] === "") return { ok: false as const, error: `${key} is required.` };
  for (const key of definition.arrays ?? []) {
    if (!(key in data)) continue;
    if (!Array.isArray(data[key]) && typeof data[key] !== "string") return { ok: false as const, error: `${key} must be a list.` };
    data[key] = Array.isArray(data[key]) ? data[key].map(String).map((item) => item.trim()).filter(Boolean) : String(data[key]).split(",").map((item) => item.trim()).filter(Boolean);
  }
  for (const key of definition.numbers ?? []) if (key in data && data[key] !== "") {
    const value = Number(data[key]);
    if (!Number.isFinite(value)) return { ok: false as const, error: `${key} must be numeric.` };
    data[key] = value;
  }
  for (const key of definition.booleans ?? []) if (key in data) data[key] = data[key] === true || data[key] === "true";
  for (const key of definition.dates ?? []) if (key in data && data[key]) {
    const value = new Date(String(data[key]));
    if (Number.isNaN(value.getTime())) return { ok: false as const, error: `${key} must be a valid date.` };
    data[key] = value;
  }
  for (const key of definition.urls ?? []) if (key in data && data[key] && !isSafeUrl(data[key])) return { ok: false as const, error: `${key} must be a safe http(s), mail, tel, or anchor URL.` };
  for (const key of definition.json ?? []) if (key in data && data[key] !== null && typeof data[key] !== "object") return { ok: false as const, error: `${key} must be structured data.` };
  if ("status" in data && !publicationStatuses[String(data.status)] && !projectStatuses[String(data.status)]) return { ok: false as const, error: "Invalid status enum value." };
  if ("publication" in data && !publicationStatuses[String(data.publication)]) return { ok: false as const, error: "Invalid publication enum value." };
  if ("visibility" in data && !visibilityStatuses[String(data.visibility)]) return { ok: false as const, error: "Invalid visibility enum value." };
  if ("slug" in data && typeof data.slug === "string" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) return { ok: false as const, error: "slug must use lowercase letters, numbers, and hyphens." };
  return { ok: true as const, data };
}
