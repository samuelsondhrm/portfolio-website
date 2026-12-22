/**
 * Every piece of site copy outside the case studies and project data.
 * Edit here.
 */

export const contact = {
  email: "samuelsondhrm@gmail.com",
  github: { label: "github.com/samuelsondhrm", href: "https://github.com/samuelsondhrm" },
  linkedin: {
    label: "linkedin.com/in/samuelsondhrm",
    href: "https://www.linkedin.com/in/samuelsondhrm",
  },
};

export const site = {
  title: "Samuelson Dharmawan Tanuraharja",
  shortName: "Samson",
  description:
    "Samson studies Computer Science at ITB in Bandung and builds backend systems and AI tools. He wants an internship for summer 2027.",
  skipLink: "Skip to content",
  nav: [
    { label: "Work", href: "/#work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "#contact" },
  ],
};

export const hero = {
  /** One entry per line on screen. */
  name: ["Samuelson", "Dharmawan", "Tanuraharja"],
  intro:
    "I'm Samson, a third-year Computer Science student at ITB in Bandung. I build backend systems and AI tools, and I lead an 11-person web team.",
  availability:
    "I want a software, backend or AI engineering internship for June to August 2027.",
  workLink: "See my work",
};

export const signature = {
  context: "Start with this one",
  caseStudyLink: "Read the case study",
  repoLink: "Open the repo",
};

export const work = {
  heading: "Five projects",
  demoLink: "Watch the 8-second demo",
  empty: "The project files are missing from this build. The code is on my GitHub.",
};

export const how = {
  heading: "How I work",
  hint: "Scroll sideways for more",
  items: [
    {
      title: "I plan for the endpoint that stalls",
      body: "The km.itb.ac.id landing page reads from a CMS. I gave it typed fallback data and a 10-second timeout, so a dead endpoint cannot hang the page.",
      source: "KM ITB, Frontend Division",
    },
    {
      title: "I break it before users do",
      body: "Our migration platform has a proxy that cuts the PostgreSQL connection in the middle of a commit. I wrote the end-to-end test that checks the SQL still ran once.",
      source: "Database migration platform",
    },
    {
      title: "I talk to people first",
      body: "I interviewed 4 shop owners for WARLOG. The owner sends a voice note in WhatsApp, and WARLOG records the sale.",
      source: "WARLOG",
    },
    {
      title: "I leave the last call to a person",
      body: "Lari Balok CV flags a foul and cuts the clip. The referee steps through it frame by frame, then confirms or cancels the call.",
      source: "Lari Balok CV",
    },
    {
      title: "I give the team a definition of done",
      body: "I lead an 11-person team at SPE ITB. We work in 2-week sprints with a definition of done, and CI runs lint, build and tests on every pull request.",
      source: "SPE ITB Student Chapter",
    },
  ],
};

export const aboutTeaser = {
  heading: "East Jakarta to Bandung",
  body: "I grew up in East Jakarta and moved to Bandung for ITB. Outside class I lead the website team at SPE ITB and help run Inkubator IT, a software house of 100+ students. I like talking to people, so say hi.",
  link: "More about me",
};

export const contactSection = {
  heading: "Say hi",
  body: "Email me and tell me what your team builds.",
};

export const caseStudy = {
  role: "Role",
  team: "Team",
  period: "When",
  stack: "Stack",
  links: "Links",
  repo: "Repo",
  live: "Live site",
  demo: "Demo",
  figures: "More pictures",
  next: "Next case study",
  back: "All projects",
};

export const about = {
  title: "About",
  metaDescription:
    "Samson grew up in East Jakarta and studies Computer Science at Institut Teknologi Bandung.",
  heading: "I'm Samson",
  story: [
    "I grew up in East Jakarta. I study Computer Science at Institut Teknologi Bandung (ITB), and I plan to graduate in July 2028. My GPA is 3.74 out of 4.00.",
    "I like talking to people and exploring things I have not tried. At ITB I split my time between classes and three student organisations.",
    "I want a software, backend or AI engineering internship for June to August 2027.",
  ],
  rolesHeading: "What I do at ITB",
  roles: [
    {
      org: "SPE ITB Student Chapter",
      role: "Website Development Manager",
      period: "Mar 2026 to present",
      points: [
        "I lead an 11-person team across frontend, backend and DevOps. We build the chapter website and a member platform, and we plan the full launch for February 2027.",
        "I designed the Go REST API: bcrypt, JWT access and refresh tokens, and 5 levels of role-based access.",
        "I chose to self-host on the chapter's VPS with Docker Compose, Nginx and PostgreSQL over Vercel and Supabase.",
      ],
    },
    {
      org: "Keluarga Mahasiswa (KM) ITB",
      role: "Vice Head, Frontend Division",
      period: "Jun 2026 to present",
      points: [
        "I rewrote the km.itb.ac.id landing page in Next.js, with content from Strapi.",
        "I built the redesigned admin dashboard for the union's link shortener and fixed expired sessions on 3 pages.",
      ],
    },
    {
      org: "Inkubator IT",
      role: "Vice Chief Executive Officer",
      period: "May 2026 to present",
      points: [
        "I help run a software house of 100+ students at ITB. We signed 24 clients.",
      ],
    },
  ],
  awardHeading: "Djarum Beasiswa Plus",
  award:
    "I hold the Djarum Beasiswa Plus scholarship for 2026/2027. The program picked 550 students from 19,000+ applicants, about 3%.",
  alsoHeading: "I also worked on",
  also: [
    { name: "Arion compiler", body: "Semantic analyzer, code generation and interpreter in C++." },
    { name: "PragmaticPlay", body: "A Chrome extension that runs KMP and Aho-Corasick in Web Workers." },
    {
      name: "Exam cheating detection",
      body: "An 11-model ensemble for the Data Slayer 4.0 Kaggle competition, in a team of 3. It scored 0.860 public macro F1.",
    },
    { name: "SVM from scratch", body: "SMO and three kernels in NumPy." },
    { name: "LunarShelf", body: "Book search with LSA and PCA, in Go and React." },
    { name: "MATA", body: "A budget transparency tool with CatBoost, LightGBM and SHAP, for the FIND IT! 2026 hackathon." },
    { name: "Nimonspoli", body: "An object-oriented game in C++ with SFML." },
  ],
  skillsHeading: "Tools I use",
  skills: [
    { group: "Languages", items: "Go, TypeScript, Python, Java, C++, C, SQL" },
    {
      group: "Backend and data",
      items:
        "Gin, FastAPI, Express, Hono, PostgreSQL, SQLite, MySQL, Firestore, BigQuery, NATS JetStream",
    },
    {
      group: "Infrastructure",
      items:
        "Docker, Nginx, GitHub Actions, OpenTelemetry, Prometheus, Grafana, k6, Google Cloud Run, Microsoft Azure",
    },
    { group: "Frontend", items: "React, Next.js, TanStack, Tailwind CSS, Three.js" },
    {
      group: "AI and ML",
      items:
        "PyTorch, timm, Ultralytics YOLO, OpenCV, scikit-learn, LightGBM, CatBoost, SHAP, NumPy, Gemini API",
    },
  ],
};

export const notFound = {
  heading: "No page here",
  body: "The link is old or has a typo. My work is one click away.",
  link: "Go to the home page",
};
