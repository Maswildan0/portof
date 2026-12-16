/* eslint-disable @typescript-eslint/no-require-imports */
const { config } = require("dotenv");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

config({ path: ".env.local" });
config();

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const sectionSeed = [
  ["about", "Hero & Profile", "Profile introduction and primary identity."],
  ["technologies", "Technology", "Technology recognition strip."],
  ["academic", "Academic Background", "Education and academic record."],
  ["experience", "Professional Journey", "Professional experience timeline."],
  ["work", "Featured Projects", "Selected projects and practical work."],
  ["activity", "Development Activity", "Verified GitHub contributions and changelog."],
  ["lab", "Project Lab", "Experiments and prototypes."],
  ["research", "Research & Publications", "Research records and publications."],
  ["organizations", "Organizations & Leadership", "Organizations and leadership records."],
  ["achievements", "Achievements & Recognition", "Evidence-led recognition records."],
  ["certifications", "Certifications", "Published certifications."],
  ["gallery", "Professional Gallery", "Personal documentation and photography."],
  ["toolbox", "Expertise & Toolbox", "Professional capabilities and technologies."],
  ["contact", "Contact", "Configured contact methods."],
];

async function createIfMissing(model, where, data) {
  const existing = await prisma[model].findFirst({ where });
  if (existing) return existing;
  return prisma[model].create({ data });
}

async function main() {
  await createIfMissing("profile", {}, {
    fullName: "Muhammad Wildan Haidar Astofuat",
    displayName: "Wildan",
    brandName: "wildan.",
    professionalId: "Finance. Data. Technology.",
    heading: "Hi, I'm Wildan.",
    subheading: "Finance. Data. Technology.",
    tagline: "Bridging Finance, Data, and Technology.",
    description: "Building practical digital solutions at the intersection of financial analysis, data, and technology.",
    location: "Bandung, Indonesia",
    currentStatus: "Currently at Telkom University",
    primaryButtonLabel: "Explore my work",
    primaryButtonHref: "#work",
    secondaryButtonLabel: "Download CV",
    secondaryButtonHref: "",
    status: "PUBLISHED",
    visibility: "PUBLIC",
  });

  await createIfMissing("education", { institution: "Telkom University" }, {
    institution: "Telkom University",
    degree: "Diploma in Accounting Information Systems",
    graduation: "2026",
    gpa: "3.86 / 4.00",
    distinction: "Cum Laude",
    displayOrder: 0,
    status: "PUBLISHED",
    visibility: "PUBLIC",
  });

  await createIfMissing("experience", { organization: "Telkom University", position: "Revenue Assurance & Support System" }, {
    organization: "Telkom University",
    position: "Revenue Assurance & Support System",
    department: "Directorate of Finance",
    employmentType: "Current",
    startDate: new Date("2026-08-01"),
    isCurrent: true,
    responsibilities: "Responsibilities and competencies can be expanded from the admin dashboard.",
    displayOrder: 0,
    status: "PUBLISHED",
    visibility: "PUBLIC",
  });
  await createIfMissing("experience", { organization: "KKDBEST", position: "Internship" }, {
    organization: "KKDBEST",
    position: "Internship",
    employmentType: "Internship",
    startDate: new Date("2025-07-01"),
    endDate: new Date("2026-05-01"),
    displayOrder: 1,
    status: "PUBLISHED",
    visibility: "PUBLIC",
  });

  const projects = [
    ["tel-u-tlh-hub", "Tel-U TLH Hub", "Finance systems", "A practical digital workspace for a university finance workflow.", ["Django", "PostgreSQL", "JavaScript"]],
    ["financial-overview", "Financial Overview", "Data / finance", "A focused view for translating financial records into useful signals and readable decisions.", ["Python", "Pandas", "Data visualization"]],
    ["personal-finance-tracker", "Personal Finance Tracker", "Productivity / systems", "A lightweight personal system for organizing spending context.", ["Python", "SQLite", "Interface design"]],
    ["pdf-toolkit", "PDF Toolkit", "Automation / tooling", "Small utilities for inspecting and transforming document-heavy work.", ["Python", "Automation", "Files"]],
  ];
  for (const [displayOrder, [slug, title, category, description, stack]] of projects.entries()) await createIfMissing("project", { slug }, { slug, title, category, description, stack, status: "COMPLETED", publication: "PUBLISHED", visibility: "PUBLIC", displayOrder, featured: slug === "tel-u-tlh-hub" });

  await createIfMissing("projectLab", { slug: "motion-trails-studio" }, { slug: "motion-trails-studio", title: "Motion Trails Studio", description: "A computer vision experiment exploring movement as a visual trace.", technology: "Python / Computer vision", technologyStack: ["Python", "Computer vision"], status: "EXPERIMENTAL", publication: "PUBLISHED", visibility: "PUBLIC", displayOrder: 0 });

  await createIfMissing("publication", { slug: "comparative-kmeans-student-performance" }, { slug: "comparative-kmeans-student-performance", title: "Comparative Analysis of K-Means, K-Means++, MiniBatchKMeans for Clustering Student Performance in EduJurnal Platform.", year: 2026, authors: [], keywords: [], status: "PUBLISHED", visibility: "PUBLIC", displayOrder: 0 });

  for (const [index, [name, position, period]] of [
    ["HIMADISA", "Head of Research and Technology", ""],
    ["Study Group Data Science", "", ""],
    ["HIPMI", "HIPVILLAGE", ""],
    ["Teaching Assistant", "", ""],
  ].entries()) await createIfMissing("organization", { name }, { name, position, period, associatedSkills: [], displayOrder: index, status: "PUBLISHED", visibility: "PUBLIC" });

  await createIfMissing("achievement", { title: "Cum Laude graduation" }, { title: "Cum Laude graduation", issuer: "Telkom University", category: "Academic", description: "Graduation distinction recorded in the academic background.", isAward: false, status: "PUBLISHED", visibility: "PUBLIC", displayOrder: 0 });

  const technologies = ["Python", "Django", "JavaScript", "PostgreSQL", "SQLite", "Git", "GitHub", "Neon", "Vercel", "Pandas", "NumPy", "Scikit-learn", "Excel"];
  for (const [displayOrder, name] of technologies.entries()) await createIfMissing("technology", { name }, { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), iconSlug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), featured: true, showInHero: true, showInExpertise: true, status: "PUBLISHED", visibility: "PUBLIC", displayOrder });

  const expertise = [
    ["Finance & accounting", "Turning financial records into clear operational context.", ["Revenue assurance", "Financial analysis", "Financial reporting", "Accounting information systems"]],
    ["Software development", "Building useful web tools around real workflows.", ["Python", "Django", "JavaScript", "Web application development"]],
    ["Data science & analytics", "Exploring patterns, models, and decisions with care.", ["Pandas", "NumPy", "Scikit-learn", "Data visualization"]],
    ["Systems & automation", "Connecting dependable tools across the work surface.", ["PostgreSQL", "SQLite", "GitHub", "Vercel", "Process automation"]],
  ];
  for (const [displayOrder, [title, description, competencies]] of expertise.entries()) await createIfMissing("expertiseCategory", { title }, { title, description, competencies, displayOrder, status: "PUBLISHED", visibility: "PUBLIC" });

  for (const [displayOrder, [key, title, description]] of sectionSeed.entries()) await prisma.section.upsert({ where: { key }, update: {}, create: { key, title, navLabel: title, description, layoutType: "default", enabled: true, displayOrder, status: "PUBLISHED" } });

  const settings = await prisma.siteSettings.findFirst();
  if (!settings) await prisma.siteSettings.create({ data: { siteTitle: "wildan. | Finance, Data, Technology", siteDescription: "Muhammad Wildan Haidar Astofuat. Bridging finance, data, and technology.", publicSyncEnabled: true } });
}

main().then(async () => { await prisma.$disconnect(); }).catch(async (error) => { console.error(error); await prisma.$disconnect(); process.exit(1); });
