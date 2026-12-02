import type { FolderSheet } from "@/components/ui/frosted-folder-lookbook";

export const section5Meta = {
  eyebrow: "",
  title: "Engineering Experience & Project Exposure",
  lead: "Open the obsidian folio to explore my Software Development Engineer (SDE) experience at Webnox Tech Pvt Ltd (Oct 2025 – Nov 2026) and production exposure across ERP, TrueGather, and upcoming AI SaaS platforms.",
  folderTitle: "Career Folio",
  folderSubtitle: "SDE Experience & SaaS Exposure",
  folderLine: "Webnox Tech Pvt Ltd · Oct 2025 – Nov 2026",
  folderFooter: "Click any spread to inspect",
  wordmark: "MANOJ",
} as const;

export const section5Sheets: FolderSheet[] = [
  {
    image: "/images/folio/exp-webnox.jpg",
    visual: "system",
    alt: "Modular Go microservices and distributed system nodes interconnected by optical routing conduits",
    code: "Exp 01",
    title: "SDE · Webnox Tech",
    detail: "Oct 2025 – Nov 2026 · Pvt Ltd",
    summary:
      "Software Development Engineer (SDE) at Webnox Tech Pvt Ltd (October 2025 – November 2026, Coimbatore, Tamil Nadu), architecting multi-tenant SaaS backends and distributed systems in Go (Golang), Next.js 15, NestJS, PostgreSQL, Apache Kafka, Redis, and Docker with TDD (Go test, Postman) in Agile sprints. B.Tech IT (VSB Engineering College, CGPA 8.20 / 10.0); NPTEL Java & Cloud, Oracle GenAI, QSpiders Java Full-Stack certified.",
    metrics: [
      "Webnox Tech Pvt Ltd · Oct 2025–Nov 2026",
      "12 Go Microservices & TDD",
      "B.Tech IT · 8.20 CGPA",
    ],
  },
  {
    image: "/images/folio/exp-erp.jpg",
    visual: "edge",
    alt: "Three suspended isometric smoked-glass architectural tiers representing the EFS, CRM, and IMS suites of Enterprise ERP",
    code: "Exp 02",
    title: "Enterprise ERP",
    detail: "EFS · CRM · IMS Suites",
    summary:
      "Production multi-tenant SaaS suite encompassing EFS (Field Service), CRM, and IMS across 12 Go microservices and 358 PostgreSQL tables with strict tenant isolation. Engineered Kafka CQRS read projections (-85% query latency), centralized KrakenD JWT Gateway (-4,000+ boilerplate lines), Transactional Outbox (99.9% reliability), and real-time Redis geospatial fleet maps.",
    metrics: [
      "EFS · CRM · IMS · 358 Tables",
      "85% Faster CQRS Projections",
      "99.9% Kafka Outbox Delivery",
    ],
    href: "https://easyfieldservices.com",
    hrefLabel: "easyfieldservices.com",
  },
  {
    image: "/images/folio/exp-truegather.jpg",
    visual: "sync",
    alt: "Architectural amphitheater ring with glowing vermilion geospatial discovery radar waves representing TrueGather SaaS",
    code: "Exp 03",
    title: "TrueGather SaaS",
    detail: "Sub-100ms · truegather.in",
    summary:
      "Multi-vendor Event Management SaaS engineered with NestJS, Next.js 14, PostgreSQL, PostGIS, Prisma ORM, RabbitMQ, Docker, and MinIO S3. Built an atomic cart & order-splitting engine with automated lead-time rules and 24-hour organizer SLAs, a 6-factor PostGIS + trigram ranking engine (<100ms across 4,200+ cities), and Sharp WebP compression (-70% KYC media overhead).",
    metrics: [
      "<100ms Across 4,200+ Cities",
      "Atomic Order-Splitting Engine",
      "-70% S3 + Sharp WebP Media",
    ],
    href: "https://truegather.in",
    hrefLabel: "truegather.in",
  },
  {
    image: "/images/folio/exp-ai-hr.jpg",
    visual: "telemetry",
    alt: "Minimalist frosted obsidian and warm cream conversational capsules orbiting a glowing vermilion AI core prism",
    code: "Exp 04",
    title: "AI HR Chatbot",
    detail: "Mini SaaS · Upcoming",
    summary:
      "Upcoming AI-powered HR assistant mini SaaS built for automated employee policy Q&A, leave and onboarding workflow assistance, and structured candidate screening — combining Oracle Generative AI foundations with streaming Next.js conversational interfaces.",
    metrics: [
      "Oracle Generative AI Foundation",
      "HR Policy & Onboarding Triage",
      "Candidate Screening Flows",
    ],
    statusBadge: "Upcoming Release — Launching in the Coming Days",
  },
];
