// =====================================================================
//  YOUR CONTENT LIVES HERE.
//  Edit this file only — every section, the 3D shards, the loader and
//  the HUD read from it. Add or remove projects freely; the shard ring
//  in the 3D scene re-arranges itself to fit however many you list.
// =====================================================================

export const profile = {
  name: "Om Gadewar",
  initials: "OG",
  role: "Computer Engineering student",
  // One or two sentences. Shown under your name on the first screen.
  intro:
    "I build software across AI and machine learning, full-stack web apps and embedded systems. Studying Computer Engineering at NMIMS University, Mumbai, and looking for internships.",
  location: "Mumbai, India",
  // Shown in the HUD readout in the corner. Any "lat, long" works.
  coordinates: "19.0760° N, 72.8777° E",
  availability: "Open to internship opportunities",
  email: "omgadewar700@gmail.com",
  resumeUrl: "", // e.g. "resume.pdf" — put the file in /public. Leave "" to hide.
};

export const socials = [
  { label: "GitHub", url: "https://github.com/Og13570" },
  // Add more like this:
  // { label: "LinkedIn", url: "https://linkedin.com/in/your-handle" },
];

// Each project becomes an ice shard in the 3D scene plus a row in the list.
//   color   — tint of the glowing core inside the shard (any CSS hex)
//   stack   — what it was built with
//   year    — optional; leave "" to hide
//   image   — optional; put files in /public/projects and write "projects/chatbot.jpg"
//   link    — optional GitHub repo / live demo URL
export const projects = [
  {
    id: "chatbot",
    title: "AI Chatbot",
    subtitle: "Conversational assistant on a Raspberry Pi",
    year: "",
    stack: "Java, Raspberry Pi 3, AI",
    color: "#4FE8FF",
    summary:
      "An AI-based chatbot built with Java on a Raspberry Pi 3 that handles user queries with intelligent responses.",
    highlights: [
      "Integrated the chatbot's software logic with Raspberry Pi hardware",
      "Applied AI concepts to understand and answer user queries",
      "Combined Java programming with embedded systems work",
    ],
    image: "",
    link: "",
  },
  {
    id: "social",
    title: "Social Media App",
    subtitle: "Real-time feeds with Flutter and Stream",
    year: "",
    stack: "Flutter, Dart, Stream Feeds SDK",
    color: "#8C6CFF",
    summary:
      "A social media app with real-time activity feeds, built with Flutter and the Stream Feeds SDK.",
    highlights: [
      "Post creation, likes, comments and user interactions",
      "Feeds that update in real time without reloading",
      "Scalable, responsive UI focused on performance and modern design",
    ],
    image: "",
    link: "",
  },
  {
    id: "rul",
    title: "Remaining Useful Life",
    subtitle: "ML for predictive maintenance",
    year: "",
    stack: "Python, machine learning, NASA C-MAPSS",
    color: "#9FF5D8",
    summary:
      "A machine learning model that predicts how long equipment can keep running, using sensor time-series data from NASA's C-MAPSS dataset.",
    highlights: [
      "Predicts Remaining Useful Life from multivariate sensor time-series",
      "Trained on NASA's C-MAPSS turbofan engine dataset",
      "Enables data-driven, predictive maintenance decisions",
    ],
    image: "",
    link: "",
  },
  {
    id: "credit",
    title: "Credit Risk & Fraud",
    subtitle: "AI for digital lending",
    year: "",
    stack: "Python, machine learning, REST API, dashboard",
    color: "#FFB8A8",
    summary:
      "An AI-driven FinTech platform that predicts credit risk and detects fraud using real-world financial data.",
    highlights: [
      "Credit risk prediction and fraud detection on real financial data",
      "Explainable ML models, so each decision can be understood",
      "Served through a REST API with an interactive dashboard",
    ],
    image: "",
    link: "",
  },
];

export const about = {
  // Paragraphs of your story. Keep each under ~60 words.
  paragraphs: [
    "I'm a Computer Engineering student at NMIMS University, in the fifth year of a six-year programme specialising in Computer Science.",
    "I work mostly in C++, Python and web technologies, with hands-on experience in software development, web apps and embedded systems. I'm looking for internships where I can put that to work on innovative projects and keep learning.",
  ],
  // Skill groups shown as chips. Add, remove or rename groups freely.
  groups: [
    { title: "Languages", items: ["Python", "C++", "Java", "SQL", "HTML / CSS", "Assembly"] },
    { title: "Technical", items: ["Full stack", "AI / ML", "DSA", "Problem solving", "Project management"] },
    { title: "Data & design", items: ["Power BI", "Excel", "SQL", "Figma"] },
    {
      title: "Soft skills",
      items: ["Leadership", "Teamwork", "Detail oriented", "Time management", "Communication", "Critical thinking"],
    },
  ],
  // Timeline below the skills. Most recent first.
  timelineTitle: "Education",
  timeline: [
    {
      period: "2021 — 2027",
      title: "Computer Engineering, Computer Science specialisation",
      org: "NMIMS University, Mumbai",
    },
  ],
};
