import type {
  ArtRecipe,
  FolderFile,
  GlassFolderProps,
} from "@/components/ui/glass-folder-cards";

export interface ResumeSheetDetail {
  name: string;
  meta: string;
  focusSummary: string;
}

export interface SuiteModuleItem {
  code: string;
  title: string;
  focus: string;
}

export interface ResumeProjectDetail {
  id: string;
  folderLabel: string;
  title: string;
  badge: string;
  organization: string;
  period: string;
  summary: string;
  liveUrl?: string;
  liveLabel?: string;
  statusNote?: string;
  suiteModules?: SuiteModuleItem[];
  stack: string[];
  highlights: string[];
  sheetDetails: Record<string, ResumeSheetDetail>;
}

export interface VaultFolderConfig {
  id: string;
  props: Omit<
    GlassFolderProps,
    | "open"
    | "onOpenChange"
    | "stage"
    | "onStageChange"
    | "onThirdClick"
    | "onFileSelect"
    | "onAdd"
    | "menu"
  >;
}

export const RESUME_PROFILE_META = {
  githubUrl: "https://github.com/Manojkumar2110",
  linkedinUrl: "https://linkedin.com/in/97-manojkumar",
  education: "B.Tech IT · VSB Engineering College (2021–2025) · CGPA 8.20 / 10.0",
  certifications: [
    "Java & Cloud Computing (NPTEL)",
    "Generative AI Professional (Oracle)",
    "Java Full-Stack Development (QSpiders)",
  ],
} as const;

const VERMILION_STREAK: ArtRecipe = {
  style: "streak",
  colors: ["#f6f4f0", "#f8dccb", "#ff4829", "#3b231e", "#171412", "#efe9df"],
  scale: 0.7,
  warp: 1.5,
  angle: -0.58,
  gloss: 0.22,
  veins: 0.1,
};

const SAGE_MARBLE: ArtRecipe = {
  style: "marble",
  colors: ["#171412", "#354b3d", "#c9dec8", "#efe9df", "#ff4829", "#fbf9f5"],
  scale: 0.72,
  warp: 2.8,
  angle: 0.42,
  gloss: 0.34,
  veins: 0.32,
};

const EMBER_OBSIDIAN: ArtRecipe = {
  style: "marble",
  colors: ["#171412", "#29221f", "#77716e", "#1c1715", "#b82a14", "#ff4829", "#f8dccb"],
  scale: 0.64,
  warp: 3.1,
  angle: -0.5,
  gloss: 0.48,
  veins: 0.55,
};

const SLATE_MARBLE: ArtRecipe = {
  style: "marble",
  colors: ["#171412", "#475766", "#c7dce9", "#efe9df", "#ff4829", "#fbf9f5"],
  scale: 0.74,
  warp: 2.9,
  angle: 1.05,
  gloss: 0.38,
  veins: 0.3,
};

export const EXTRA_ERP_SHEETS: (FolderFile & { detail: ResumeSheetDetail })[] = [
  {
    name: "Outbox Workers",
    meta: "ACID · 99.9% Delivery",
    detail: {
      name: "Outbox Workers",
      meta: "ACID · 99.9% Delivery",
      focusSummary:
        "Guaranteed zero message loss and 99.9% event delivery reliability during broker downtime via the Transactional Outbox pattern and async Kafka relay workers.",
    },
  },
  {
    name: "Containerized TDD",
    meta: "Go Test · Agile Scrum",
    detail: {
      name: "Containerized TDD",
      meta: "Go Test · Agile Scrum",
      focusSummary:
        "Comprehensive unit and integration test suites built with Go test and Postman across containerized microservices within Scrum sprint cycles.",
    },
  },
];

export const RESUME_PROJECTS: Record<string, ResumeProjectDetail> = {
  "erp-saas": {
    id: "erp-saas",
    folderLabel: "Enterprise ERP (EFS · CRM · IMS)",
    title: "Enterprise Multi-Tenant ERP Platform — EFS, CRM & IMS",
    badge: "Resume Project 01 · Webnox Tech Pvt Ltd",
    organization: "Software Development Engineer (SDE) · Webnox Tech Pvt Ltd",
    period: "October 2025 – November 2026 · Coimbatore, Tamil Nadu, India",
    liveUrl: "https://easyfieldservices.com",
    liveLabel: "easyfieldservices.com",
    summary:
      "Multi-tenant ERP ecosystem uniting EFS (Easy Field Services), CRM, and IMS modules—powered by 12 Go microservices, centralized KrakenD API routing, Kafka CQRS read projections, and Redis geospatial fleet tracking.",
    suiteModules: [
      {
        code: "EFS",
        title: "Easy Field Services",
        focus: "Live dispatch maps, Redis GEO tracking, & sub-second field telemetry.",
      },
      {
        code: "CRM",
        title: "Customer Relationship",
        focus: "Multi-tenant client pipelines, KrakenD RBAC auth, & isolated schemas.",
      },
      {
        code: "IMS",
        title: "Inventory Management",
        focus: "Stock orchestration, CQRS read models, & ACID Transactional Outbox sync.",
      },
    ],
    stack: [
      "Go (Golang)",
      "KrakenD API Gateway",
      "Apache Kafka",
      "gRPC",
      "PostgreSQL",
      "Redis",
      "Next.js 15",
      "Docker",
    ],
    highlights: [
      "Architected an event-driven CQRS read-model pattern across 5 Go microservices using Apache Kafka and PostgreSQL read replicas, reducing inter-service query latency by 85% and eliminating expensive cross-network joins.",
      "Engineered a centralized KrakenD API Gateway standardizing stateless JWT authentication, tenant context injection, and rate limiting, eliminating 4,000+ lines of duplicate routing boilerplate across 12 microservices.",
      "Secured strict multi-tenant data isolation across 358 PostgreSQL tables and 12 Go microservices by implementing centralized query middleware, preventing cross-tenant data leakage.",
      "Guaranteed zero message loss and 99.9% event delivery reliability during broker downtime by implementing the Transactional Outbox pattern with ACID transactions and asynchronous Kafka relay workers.",
      "Developed a high-throughput telemetry ingestion pipeline using Redis geospatial indexing, Kafka event streams, and Next.js dispatch maps, enabling real-time fleet tracking with sub-second update latency.",
      "Authored comprehensive unit and integration tests (Go test, Postman) for containerized microservices, adhering to TDD principles within daily Agile/Scrum sprint cycles and peer code reviews.",
    ],
    sheetDetails: {
      "Project Exposure": {
        name: "Project Exposure",
        meta: "EFS · CRM · IMS Suite",
        focusSummary:
          "Production Enterprise ERP spanning EFS (easyfieldservices.com), CRM, and IMS across 12 Go microservices, 358 PostgreSQL tables, and KrakenD API routing.",
      },
      "EFS · Field Service": {
        name: "EFS · Field Service",
        meta: "Redis GEO · Kafka Telemetry",
        focusSummary:
          "Easy Field Services dispatch engine streaming geospatial fleet updates over Kafka event streams, Redis GEO indexing, and Next.js real-time maps.",
      },
      "CRM · Tenant Suite": {
        name: "CRM · Tenant Suite",
        meta: "KrakenD · 358 Tables RBAC",
        focusSummary:
          "Multi-tenant CRM operations protected by centralized JWT middleware across 12 microservices and strict tenant query isolation across 358 tables.",
      },
      "IMS · ERP Core": {
        name: "IMS · ERP Core",
        meta: "CQRS · -85% Query Latency",
        focusSummary:
          "Inventory & ERP core implementing Apache Kafka CQRS read projections (-85% query latency) and ACID Transactional Outbox delivery guarantees.",
      },
    },
  },
  "truegather-saas": {
    id: "truegather-saas",
    folderLabel: "TrueGather SaaS",
    title: "Event Management SaaS Platform (TrueGather) — Multi-Vendor Ticketing & Booking",
    badge: "Resume Project 02 · Webnox Tech Pvt Ltd",
    organization: "Software Development Engineer (SDE) · Webnox Tech Pvt Ltd",
    period: "October 2025 – November 2026 · Coimbatore, Tamil Nadu, India",
    liveUrl: "https://truegather.in",
    liveLabel: "truegather.in",
    summary:
      "Multi-vendor event ticketing and booking SaaS engineered with an atomic order-splitting engine, sub-100ms PostGIS hybrid search across 4,200+ Indian cities, and automated S3 WebP KYC media pipelines.",
    stack: [
      "NestJS",
      "Next.js 14",
      "Node.js",
      "PostgreSQL",
      "PostGIS",
      "Prisma ORM",
      "RabbitMQ",
      "Docker",
      "MinIO S3",
    ],
    highlights: [
      "Orchestrated multi-tenant SaaS booking workflows by engineering an atomic cart and order-splitting engine, isolating organizer packages with automated lead-time validations and 24-hour response SLAs.",
      "Accelerated vendor discovery to sub-100ms across 4,200+ Indian cities by building a 6-factor hybrid search ranking engine combining PostgreSQL trigram similarity, PostGIS spatial coordinates, and distance decay algorithms.",
      "Automated media compression using MinIO S3 and Sharp, converting image uploads to WebP format and reducing cloud storage and bandwidth overhead by 70% for KYC verification.",
    ],
    sheetDetails: {
      "Project Exposure": {
        name: "Project Exposure",
        meta: "TrueGather · truegather.in",
        focusSummary:
          "Multi-vendor event booking SaaS live at truegather.in built with NestJS, Next.js 14, PostGIS geospatial discovery, RabbitMQ, and MinIO S3.",
      },
      "Order-Split Engine": {
        name: "Order-Split Engine",
        meta: "Atomic Cart · 24h SLAs",
        focusSummary:
          "Atomic multi-vendor cart and order-splitting workflow isolating per-organizer packages with automated lead-time validation and 24-hour SLA enforcement.",
      },
      "Sub-100ms Geo Search": {
        name: "Sub-100ms Geo Search",
        meta: "PostGIS · 4,200+ Cities",
        focusSummary:
          "6-factor hybrid search ranking uniting PostgreSQL trigram similarity, PostGIS coordinates, and distance decay for sub-100ms discovery across 4,200+ cities.",
      },
      "MinIO S3 & WebP": {
        name: "MinIO S3 & WebP",
        meta: "Sharp · -70% Storage",
        focusSummary:
          "Automated Sharp image pipeline optimizing uploaded KYC media to WebP inside MinIO S3, cutting storage and bandwidth overhead by 70%.",
      },
    },
  },
  "ai-hr-chatbot": {
    id: "ai-hr-chatbot",
    folderLabel: "AI HR Chatbot",
    title: "AI-Based HR Chatbot — Multi-Tenant Mini SaaS Application",
    badge: "Mini SaaS 03 · Upcoming Release",
    organization: "Mini SaaS Product Build · Full-Stack + Generative AI",
    period: "Upcoming Launch · Active Development",
    statusNote: "Upcoming release — launching in the coming days",
    summary:
      "Self-serve multi-tenant AI HR chatbot enabling organizations to ingest internal policy handbooks, onboarding guides, and leave rules for grounded RAG Q&A, candidate assistance, and workspace-isolated HR workflows.",
    stack: [
      "Next.js",
      "React",
      "Node.js",
      "PostgreSQL",
      "RAG / Vector Search",
      "LLM Streaming",
      "RBAC",
    ],
    highlights: [
      "Built a multi-tenant HR knowledge ingestion workflow so teams can upload internal handbooks, leave policies, and onboarding guides into isolated tenant contexts.",
      "Engineered a streaming RAG conversational assistant delivering instant, policy-grounded answers for employees and candidates with source references.",
      "Designed mini-SaaS workspace access controls with role boundaries, prompt guardrails, and clean human-HR escalation paths across desktop and mobile.",
    ],
    sheetDetails: {
      "Project Exposure": {
        name: "Project Exposure",
        meta: "AI HR · Upcoming SaaS",
        focusSummary:
          "Upcoming multi-tenant AI-powered HR chatbot mini-SaaS automating employee policy Q&A, candidate guidance, and onboarding knowledge lookup.",
      },
      "Policy RAG Engine": {
        name: "Policy RAG Engine",
        meta: "Tenant Docs · Citations",
        focusSummary:
          "Workspace-scoped document chunking and retrieval pipeline indexing company handbooks and HR rules with cited grounded responses.",
      },
      "Streamed HR Assistant": {
        name: "Streamed HR Assistant",
        meta: "Next.js · LLM Streaming",
        focusSummary:
          "Interactive conversational interface with real-time token streaming, leave/onboarding prompts, and structured HR escalation handoff.",
      },
    },
  },
};

export const section4Folders: VaultFolderConfig[] = [
  {
    id: "erp-saas",
    props: {
      label: "Enterprise ERP",
      meta: "EFS · CRM · IMS",
      tone: "light",
      art: VERMILION_STREAK,
      seed: 4,
      action: "add",
      labelPlacement: "bottom-left",
      appearDelay: 0,
      files: [
        { name: "Project Exposure", meta: "EFS · CRM · IMS Suite", art: "ember" },
        { name: "EFS · Field Service", meta: "Redis GEO · Telemetry", art: "aurora" },
        { name: "CRM · Tenant Suite", meta: "KrakenD · 358 Tables" },
        { name: "IMS · ERP Core", meta: "CQRS · Kafka · Outbox" },
      ],
    },
  },
  {
    id: "truegather-saas",
    props: {
      label: "TrueGather SaaS",
      meta: "truegather.in",
      tone: "light",
      art: "none",
      seed: 9,
      action: "more",
      labelPlacement: "top-left",
      appearDelay: 120,
      files: [
        { name: "Project Exposure", meta: "truegather.in", art: SLATE_MARBLE },
        { name: "Order-Split Engine", meta: "Atomic Cart · 24h SLAs", art: SAGE_MARBLE },
        { name: "Sub-100ms Geo Search", meta: "PostGIS · 4,200+ Cities" },
        { name: "MinIO S3 & WebP", meta: "Sharp · -70% Overhead" },
      ],
    },
  },
  {
    id: "ai-hr-chatbot",
    props: {
      label: "AI HR Chatbot",
      meta: "Mini SaaS · Upcoming",
      tone: "dark",
      art: EMBER_OBSIDIAN,
      seed: 14,
      action: "none",
      labelPlacement: "top-right",
      appearDelay: 240,
      files: [
        { name: "Project Exposure", meta: "AI HR · Upcoming", art: EMBER_OBSIDIAN },
        { name: "Policy RAG Engine", meta: "Tenant Docs · Citations" },
        { name: "Streamed HR Assistant", meta: "Next.js · LLM UI", art: "dusk" },
      ],
    },
  },
];
