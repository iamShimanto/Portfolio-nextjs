export const owner = {
  name: "Shimanto Sarkar",
  shortName: "Shimanto",
  role: "Full-Stack Developer at Telefect IT Ltd",
  location: "Uttara, Dhaka, Bangladesh",
  tagline:
    "Builds scalable full-stack web applications, AI tooling, and interactive 3D experiences that are fast, responsive, and memorable.",
  about:
    "Full-Stack Developer at Telefect IT, Uttara (since February 2026), building a Tourism ERP and the Shuzog service marketplace. Founder of ByteFlyo, a digital agency building production web platforms, AI tools and content systems. Diploma in Computer Science & Engineering, Pabna Polytechnic Institute (2020–2024).",
  email: "shimanto.dev.bd@gmail.com",
  phone: "+880 1750-658101",
  phoneHref: "tel:+8801750658101",
  github: "https://github.com/iamShimanto",
  githubHandle: "@iamShimanto",
  linkedin: "https://www.linkedin.com/in/iam-shimanto",
  telegram: "https://t.me/iamshimanto",
  telegramHandle: "@iamshimanto",
  website: "https://shimantosarkar.dev",
  websiteLabel: "shimantosarkar.dev",
} as const;

export const experience = [
  {
    id: "telefect",
    role: "Junior Full-Stack Developer",
    company: "Telefect IT, Uttara",
    period: "Feb 2026 – Present",
    summary: "Tourism ERP and the Shuzog marketplace, with 7 dashboards live.",
  },
  {
    id: "byteflyo",
    role: "Founder",
    company: "ByteFlyo",
    period: "2026 – Present",
    summary: "Software agency.",
  },
] as const;

export const education = {
  degree: "Diploma in CSE",
  school: "Pabna Polytechnic Institute",
  period: "2020 – 2024",
  summary: "Computer Science & Engineering.",
} as const;

export const skills = [
  { id: "react", label: "React", note: "Interface systems" },
  { id: "nextjs", label: "Next.js", note: "App Router products" },
  { id: "typescript", label: "TypeScript", note: "Typed application code" },
  { id: "nodejs", label: "Node.js", note: "Services and APIs" },
  { id: "express", label: "Express", note: "REST API backends" },
  { id: "go", label: "Go", note: "Fast server binaries" },
  { id: "python", label: "Python", note: "Tooling and automation" },
  { id: "mongodb", label: "MongoDB", note: "Document data models" },
  { id: "postgres", label: "PostgreSQL", note: "SQL data models" },
  { id: "redis", label: "Redis", note: "Caching and rate limits" },
  { id: "bullmq", label: "BullMQ", note: "Background job queues" },
  { id: "websocket", label: "WebSocket", note: "Realtime updates" },
  { id: "elasticsearch", label: "Elasticsearch", note: "Full-text search" },
  { id: "docker", label: "Docker", note: "Repeatable deploys" },
  { id: "aws", label: "AWS", note: "Cloud hosting" },
  { id: "devops", label: "DevOps", note: "Build and release pipelines" },
  { id: "three", label: "Three.js", note: "Realtime 3D scenes" },
  { id: "gsap", label: "GSAP", note: "Scroll choreography" },
  { id: "seo", label: "SEO", note: "Search-ready pages" },
] as const;

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  id: string;
  index: string;
  name: string;
  kicker: string;
  summary: string;
  stack: string[];
  yearNote: string;
  links: ProjectLink[];
  highlights: string[];
  story: string[];
  palette: [string, string, string];
};

export const projects: Project[] = [
  {
    id: "llmswitch",
    index: "01",
    name: "LLMSwitch",
    kicker: "Open-source AI gateway",
    summary:
      "One OpenAI-compatible endpoint for 250+ LLM providers, with unified routing and observability.",
    stack: ["TypeScript"],
    yearNote: "Open source · MIT",
    links: [
      { label: "GitHub", href: "https://github.com/iamShimanto/llmswitch" },
    ],
    highlights: [
      "Point any OpenAI-compatible client at a single local base URL.",
      "Route across 250+ providers with fallback when a provider is unavailable.",
      "Dashboard for providers, usage, budgets, and API keys.",
      "Runs locally, with keys and history kept on the machine.",
    ],
    story: [
      "LLMSwitch is an open-source AI gateway. Developers, coding tools, and self-hosters can use one API key and one base URL instead of wiring each model provider by hand.",
      "The gateway speaks an OpenAI-compatible API, including chat completions, and can choose a provider automatically or pin a specific model. Named combos chain providers so a request can fall through when one route fails.",
      "Cost controls, usage logs, and a local dashboard sit beside the router. The project is MIT licensed and designed to run on the developer's own machine.",
    ],
    palette: ["#7ee0d6", "#f0c27a", "#f4efe6"],
  },
  {
    id: "devpeak",
    index: "02",
    name: "DevPeak",
    kicker: "Open-source AI development studio",
    summary:
      "An open-source AI development studio for accelerating engineering workflows.",
    stack: ["Python"],
    yearNote: "Open source · MIT",
    links: [{ label: "GitHub", href: "https://github.com/iamShimanto/devpeak" }],
    highlights: [
      "Turns a coding harness into a small team that plans, builds, tests, reviews, and ships.",
      "Agents, skills, and commands are written once and adapted per harness.",
      "A command loop takes a goal from a one-sentence brief through release.",
      "Written primarily in Python and published under the MIT license.",
    ],
    story: [
      "DevPeak is an open-source AI development studio. A developer describes a goal in plain language, and the studio breaks the work into a plan, implementation, tests, review, and a release checklist.",
      "The core is shared. Harness-specific folders are generated from that core so the same workflow can run in the coding tools a team already uses.",
      "The public repository is written primarily in Python and published under the MIT license.",
    ],
    palette: ["#f0b35a", "#ff8a5b", "#f6efe4"],
  },
  {
    id: "byteflyo",
    index: "03",
    name: "ByteFlyo Shop",
    kicker: "Bangladesh phone price catalog",
    summary:
      "A high-speed Bangladesh mobile phone price catalog and comparison engine.",
    stack: ["Go", "HTMX", "PostgreSQL"],
    yearNote: "Live catalog",
    links: [
      { label: "GitHub", href: "https://github.com/iamShimanto/phone-price-bd" },
      { label: "Live site", href: "https://byteflyo.shop" },
    ],
    highlights: [
      "Server-rendered Go pages with HTMX, backed by PostgreSQL.",
      "Catalog covers 2,461 models across 34 brands.",
      "Missing prices stay blank and render as price on request.",
      "Price history is append-only.",
    ],
    story: [
      "ByteFlyo Shop is the Bangladesh mobile phone price catalog and comparison engine. The public site is byteflyo.shop.",
      "The application is a single Go binary with HTML templates, HTMX, and PostgreSQL. There is no Node runtime in the request path.",
      "The catalog records live and discontinued models. A price is shown only when it has been verified; otherwise the page says the price is on request or that the model is discontinued.",
    ],
    palette: ["#8ec5ff", "#7ee0d6", "#f4efe6"],
  },
  {
    id: "secondboot",
    index: "04",
    name: "SecondBoot",
    kicker: "Electronics commerce platform",
    summary: "A Bangladesh-first electronics commerce platform.",
    stack: ["TypeScript", "Next.js"],
    yearNote: "Commerce and operations",
    links: [
      { label: "GitHub", href: "https://github.com/iamShimanto/secondboot" },
    ],
    highlights: [
      "Single-vendor, multi-category electronics commerce for Bangladesh.",
      "Inventory covers new, open-box, pre-owned, refurbished, and parts-only units.",
      "Next.js storefront with an Express API and PostgreSQL.",
      "Categories, attributes, variants, and inspection templates are data-driven.",
    ],
    story: [
      "SecondBoot is a Bangladesh-first electronics commerce and operations platform. One repository holds the Next.js app, the Express backend, and the PostgreSQL database.",
      "The catalog is built for mixed condition inventory: new, open-box, pre-owned, refurbished, and parts-only, with serialized and quantity stock.",
      "The public repository describes local payment and courier adapters. Live payment credentials are not claimed in that documentation.",
    ],
    palette: ["#c9a6ff", "#7ee0d6", "#f4efe6"],
  },
  {
    id: "scissor",
    index: "05",
    name: "Scissor",
    kicker: "Brooklyn hair salon platform",
    summary:
      "A modern Brooklyn hair salon web platform with Next.js 16 and an admin dashboard.",
    stack: ["TypeScript", "Next.js"],
    yearNote: "Public site and admin",
    links: [
      { label: "GitHub", href: "https://github.com/iamShimanto/scissor-site" },
      { label: "Live site", href: "https://scissor.byteflyo.shop" },
    ],
    highlights: [
      "Public salon site with services, stylists, lookbook, and booking.",
      "Admin dashboard for bookings, services, content, and settings.",
      "Built with Next.js 16 and TypeScript.",
      "Live at scissor.byteflyo.shop.",
    ],
    story: [
      "Scissor is the web platform for a Brooklyn hair salon. The public site covers the studio story, service menu, stylists, transformations, lookbook, and booking.",
      "A separate admin area manages bookings, services, stylists, customers, reviews, media, and site settings.",
      "The project is a Next.js 16 application written in TypeScript. The live site is published at scissor.byteflyo.shop.",
    ],
    palette: ["#f0a3b5", "#f0c27a", "#f7f1ea"],
  },
  {
    id: "resume",
    index: "06",
    name: "FreeResumeBuilder.cv",
    kicker: "Free resume builder",
    summary:
      "A fast, free resume builder web application operated by Shimanto.",
    stack: ["Resume builder"],
    yearNote: "Operated by Shimanto",
    links: [{ label: "Live site", href: "https://freeresumebuilder.cv" }],
    highlights: [
      "Build a resume or CV in the browser and download a clean PDF or DOCX.",
      "50 free resume and CV templates.",
      "394 profession examples, plus an ATS keyword checker.",
      "No watermark on the downloaded PDF.",
    ],
    story: [
      "FreeResumeBuilder.cv is a free resume builder operated by Shimanto Sarkar. The product is aimed at people who want a professional resume without a paywall or watermark at download.",
      "Visitors can start from a template or a profession example, edit with a live preview, and download a PDF or DOCX. Building and previewing do not require an account; downloading uses a free account.",
      "The live application is at freeresumebuilder.cv.",
    ],
    palette: ["#d7f28a", "#7ee0d6", "#f4efe6"],
  },
  {
    id: "equatorpost",
    index: "07",
    name: "Equator Post",
    kicker: "Global news platform",
    summary:
      "An English-language global news platform for readers in the US, UK, and EU.",
    stack: ["Next.js", "PostgreSQL"],
    yearNote: "Live newsroom",
    links: [{ label: "Live site", href: "https://equatorpost.com" }],
    highlights: [
      "960+ published articles.",
      "Full A–Z admin for running the publication.",
      "Automatic posting to Facebook.",
      "Next.js front end backed by PostgreSQL.",
    ],
    story: [
      "Equator Post is an English global news platform written for readers in the US, UK, and EU. It explains world news in plain language across economy, tech and AI, and world coverage.",
      "The newsroom runs from a full A–Z admin, and stories can be posted to Facebook automatically.",
      "The platform is built with Next.js and PostgreSQL. The live site is equatorpost.com.",
    ],
    palette: ["#6ea8ff", "#f0c27a", "#f4efe6"],
  },
  {
    id: "banglanews24",
    index: "08",
    name: "BanglaNews24",
    kicker: "Bangla news platform",
    summary:
      "A Bangla news platform with an automated editorial desk.",
    stack: ["Next.js", "PostgreSQL"],
    yearNote: "Live newsroom",
    links: [{ label: "Live site", href: "https://banglanews24.site" }],
    highlights: [
      "400+ published articles in Bangla.",
      "Automated editorial desk behind the site.",
      "Sections for national, politics, economy, sports, entertainment, and technology news.",
      "Next.js front end backed by PostgreSQL.",
    ],
    story: [
      "BanglaNews24 is a Bangla-language news platform covering Bangladesh and the world, from national and political news to sports, entertainment, technology, and jobs.",
      "An automated editorial desk supports the publishing workflow and keeps the site updated through the day.",
      "The platform is built with Next.js and PostgreSQL. The live site is banglanews24.site.",
    ],
    palette: ["#8fd18a", "#ff8a5b", "#f4efe6"],
  },
  {
    id: "ajkercircular",
    index: "09",
    name: "AjkerCircular",
    kicker: "Bangladesh job circular platform",
    summary:
      "A Bangladesh job circular platform with an hourly approval desk.",
    stack: ["Next.js"],
    yearNote: "Live job board",
    links: [{ label: "Live site", href: "https://ajkercircular.cv" }],
    highlights: [
      "Hourly approval desk for new circulars.",
      "Government and private job circulars in one place.",
      "Deadline-first listings with deadline alerts.",
      "Results, admit cards, and admission notices alongside jobs.",
    ],
    story: [
      "AjkerCircular is a job circular platform for Bangladesh. It publishes government and private circulars in Bangla, with the application deadline up front.",
      "New circulars pass through an hourly approval desk. Results, admit cards, admission notices, and guides sit beside the job listings.",
      "The platform is built with Next.js. The live site is ajkercircular.cv.",
    ],
    palette: ["#7ee0d6", "#d7f28a", "#f4efe6"],
  },
  {
    id: "petbillu",
    index: "10",
    name: "PetBillu",
    kicker: "Pet shop e-commerce",
    summary:
      "A pet shop e-commerce store for Bangladesh with Steadfast courier integration.",
    stack: ["Next.js", "Express", "MongoDB"],
    yearNote: "Live store",
    links: [{ label: "Live site", href: "https://petbillu.com" }],
    highlights: [
      "Steadfast courier integration for deliveries.",
      "Cat and dog food, litter, and accessories in one catalog.",
      "Cash on delivery and order tracking.",
      "Storefront available in English and Bangla.",
    ],
    story: [
      "PetBillu is an online pet shop based in Dhaka that delivers across Bangladesh. The catalog covers cat food, dog food, litter, and accessories.",
      "Customers can browse in English or Bangla, pay cash on delivery, and track their orders. Deliveries are handled through the Steadfast courier integration.",
      "The store is built with a Next.js front end, an Express API, and MongoDB. The live site is petbillu.com.",
    ],
    palette: ["#f0b35a", "#8ec5ff", "#f4efe6"],
  },
  {
    id: "joudperfume",
    index: "11",
    name: "Joud Perfume",
    kicker: "Perfume e-commerce",
    summary:
      "A perfume e-commerce store with courier booking and an admin panel.",
    stack: ["Next.js"],
    yearNote: "Live store",
    links: [{ label: "Live site", href: "https://joudperfume.com.bd" }],
    highlights: [
      "Courier booking for customer orders.",
      "Admin panel for running the store.",
      "Shop and curated packages for men, women, and attar.",
    ],
    story: [
      "Joud Perfume is an online store for perfume and attar in Bangladesh, with a shop, curated packages, customer reviews, and a blog.",
      "Behind the storefront, an admin panel runs the store and courier booking moves orders on to delivery.",
      "The store is built with Next.js. The live site is joudperfume.com.bd.",
    ],
    palette: ["#c9a6ff", "#f0c27a", "#f7f1ea"],
  },
  {
    id: "byteflyo-api",
    index: "12",
    name: "ByteFlyo API",
    kicker: "AI API gateway",
    summary:
      "An AI API gateway with credit-based billing, 9 models, and a referral system.",
    stack: ["TypeScript", "PostgreSQL", "Redis"],
    yearNote: "Live API",
    links: [{ label: "Live site", href: "https://byteflyo.tech" }],
    highlights: [
      "9 models behind one API key and one balance.",
      "Credit-based billing with a usage record for every request.",
      "Built-in referral system.",
      "Works with OpenAI-compatible tools through a single base URL.",
    ],
    story: [
      "ByteFlyo API is an AI API gateway. Developers use one key and one base URL to reach 9 models from their coding tools and scripts.",
      "Billing is credit-based: usage is drawn from a single balance, and each request is recorded with its token breakdown. A referral system is part of the platform.",
      "The gateway is built with TypeScript, PostgreSQL, and Redis. The live site is byteflyo.tech.",
    ],
    palette: ["#8ec5ff", "#f0a3b5", "#f4efe6"],
  },
];

export const sections = [
  { id: "hero", label: "Intro" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;
