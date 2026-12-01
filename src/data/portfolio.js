// =====================================================================
//  YOUR CONTENT LIVES HERE.
//  Edit this file only — every section, the 3D shards, the loader and
//  the HUD read from it. Add or remove projects freely; the shard ring
//  in the 3D scene re-arranges itself to fit however many you list.
// =====================================================================

export const profile = {
  name: "Your Name",
  initials: "YN",
  role: "Designer & developer",
  // One or two sentences. Shown under your name on the first screen.
  intro:
    "I design and build brand systems, product interfaces and print. Based in [City], open to freelance and full-time work.",
  location: "City, Country",
  // Shown in the HUD readout in the corner. Any "lat, long" works.
  coordinates: "64.1466° N, 21.9426° W",
  availability: "Available from January 2027",
  email: "hello@example.com",
  resumeUrl: "", // e.g. "/resume.pdf" — put the file in /public. Leave "" to hide.
};

export const socials = [
  { label: "GitHub", url: "https://github.com/yourusername" },
  { label: "LinkedIn", url: "https://linkedin.com/in/yourusername" },
  { label: "Instagram", url: "https://instagram.com/yourusername" },
];

// Each project becomes an ice shard in the 3D scene plus a row in the list.
//   color   — tint of the glowing core inside the shard (any CSS hex)
//   image   — optional; put files in /public/projects and write "projects/ora.jpg"
//   link    — optional live site / case study URL
export const projects = [
  {
    id: "ora",
    title: "Ora",
    subtitle: "Grocery delivery rebrand",
    year: "2025",
    role: "Identity, packaging",
    color: "#4FE8FF",
    summary:
      "A full identity refresh for a regional grocery delivery service — logo, packaging system and a motion language for the app.",
    highlights: [
      "Replace with an outcome, e.g. \"App store rating up from 3.9 to 4.6\"",
      "Replace with what you owned on the project",
      "Replace with the tools or methods you used",
    ],
    image: "",
    link: "",
  },
  {
    id: "fieldnote",
    title: "Fieldnote",
    subtitle: "Journaling app",
    year: "2024",
    role: "Product, UI system",
    color: "#8C6CFF",
    summary:
      "A calm, offline-first journaling app. I led product design from first sketches to a shipped component library.",
    highlights: ["Outcome goes here", "Your responsibility goes here"],
    image: "",
    link: "",
  },
  {
    id: "almanac",
    title: "Almanac",
    subtitle: "Quarterly print journal",
    year: "2024",
    role: "Editorial, typography",
    color: "#9FF5D8",
    summary:
      "Art direction and typesetting for a 160-page quarterly on climate and craft.",
    highlights: ["Outcome goes here", "Your responsibility goes here"],
    image: "",
    link: "",
  },
  {
    id: "kiln",
    title: "Kiln",
    subtitle: "Ceramics studio website",
    year: "2023",
    role: "Web, art direction",
    color: "#FFB8A8",
    summary:
      "A slow, tactile website for a ceramics studio, with a shop and a class booking flow.",
    highlights: ["Outcome goes here", "Your responsibility goes here"],
    image: "",
    link: "",
  },
  {
    id: "drift",
    title: "Drift",
    subtitle: "Generative poster series",
    year: "2023",
    role: "Creative coding",
    color: "#C9E4FF",
    summary:
      "Twenty-four posters generated from wind data, printed in risograph.",
    highlights: ["Outcome goes here"],
    image: "",
    link: "",
  },
];

export const about = {
  // Paragraphs of your story. Keep each under ~60 words.
  paragraphs: [
    "I move between screens and paper — a brand system one week, an interface the next, a printed piece after that.",
    "I care most about the details that make something feel considered rather than default, and I write the code when the idea needs it.",
  ],
  skills: [
    "Brand identity",
    "Product design",
    "Design systems",
    "Editorial & print",
    "React & three.js",
    "Motion",
  ],
  tools: ["Figma", "After Effects", "Adobe CC", "Blender", "VS Code"],
  // Most recent first.
  experience: [
    { period: "2024 — now", title: "Design lead", org: "Company A" },
    { period: "2021 — 2024", title: "Product designer", org: "Company B" },
    { period: "2019 — 2021", title: "Junior designer", org: "Studio C" },
  ],
};
