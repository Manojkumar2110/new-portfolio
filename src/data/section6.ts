import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Blocks,
  Box,
  Code2,
  Compass,
  Cpu,
  Database,
  FileCode2,
  Gauge,
  GitBranch,
  Globe,
  KeyRound,
  Layers,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";

export type CraftCategory = "Frontend" | "Backend" | "Data" | "Infra";

export interface CraftCardItem {
  id: string;
  code: string;
  title: string;
  category: CraftCategory;
  metric: string;
  detail: string;
  tone: "paper" | "stone" | "ink";
  iconKey:
    | "code"
    | "server"
    | "database"
    | "cpu"
    | "layers"
    | "git"
    | "globe"
    | "shield"
    | "zap"
    | "terminal"
    | "workflow"
    | "activity"
    | "box"
    | "sparkles"
    | "compass"
    | "gauge"
    | "key"
    | "webhook"
    | "file"
    | "blocks";
}

export const CRAFT_ICON_MAP: Record<CraftCardItem["iconKey"], LucideIcon> = {
  code: Code2,
  server: Server,
  database: Database,
  cpu: Cpu,
  layers: Layers,
  git: GitBranch,
  globe: Globe,
  shield: ShieldCheck,
  zap: Zap,
  terminal: Terminal,
  workflow: Workflow,
  activity: Activity,
  box: Box,
  sparkles: Sparkles,
  compass: Compass,
  gauge: Gauge,
  key: KeyRound,
  webhook: Webhook,
  file: FileCode2,
  blocks: Blocks,
};

export const section6Meta = {
  eyebrow: "",
  introTitle: "Full-stack depth across twenty disciplines.",
  introHint: "Scroll to morph · Hover to flip · Click to inspect",
  arcTitle: "Interactive Stack Constellation",
  arcSubtitle:
    "Every card represents a production discipline unifying resilient APIs, typed contracts, and crisp interfaces across desktop and mobile.",
} as const;

export const section6Cards: CraftCardItem[] = [
  {
    id: "nextjs",
    code: "01",
    title: "Next.js RSC",
    category: "Frontend",
    metric: "App Router",
    detail: "Streaming server boundaries, partial prefetching, and minimal client JS.",
    tone: "ink",
    iconKey: "layers",
  },
  {
    id: "typescript",
    code: "02",
    title: "TypeScript 5",
    category: "Frontend",
    metric: "Strict Contracts",
    detail: "End-to-end discriminated unions and typed DTOs across API and UI.",
    tone: "paper",
    iconKey: "file",
  },
  {
    id: "postgres",
    code: "03",
    title: "PostgreSQL",
    category: "Data",
    metric: "ACID + Index",
    detail: "Composite indexing, parameterized SQL queries, and transactional safety.",
    tone: "stone",
    iconKey: "database",
  },
  {
    id: "react19",
    code: "04",
    title: "React 19",
    category: "Frontend",
    metric: "Concurrent",
    detail: "Clean local state scoping, ref discipline, and smooth hook ergonomics.",
    tone: "paper",
    iconKey: "blocks",
  },
  {
    id: "nodejs",
    code: "05",
    title: "Node.js APIs",
    category: "Backend",
    metric: "Async I/O",
    detail: "Non-blocking service routes, connection pooling, and structured handlers.",
    tone: "ink",
    iconKey: "server",
  },
  {
    id: "tailwind",
    code: "06",
    title: "Tailwind v4",
    category: "Frontend",
    metric: "Design Tokens",
    detail: "Unified palette variables, container queries, and responsive fluid grids.",
    tone: "stone",
    iconKey: "sparkles",
  },
  {
    id: "redis",
    code: "07",
    title: "Redis Cache",
    category: "Data",
    metric: "Sub-5ms Read",
    detail: "Write-through caching, pub/sub rooms, and atomic rate-limit counters.",
    tone: "paper",
    iconKey: "zap",
  },
  {
    id: "queues",
    code: "08",
    title: "DAG Queues",
    category: "Backend",
    metric: "Idempotent",
    detail: "Deterministic worker pipelines with exponential retry backoff and DLQ replay.",
    tone: "ink",
    iconKey: "workflow",
  },
  {
    id: "websockets",
    code: "09",
    title: "WebSockets",
    category: "Backend",
    metric: "Live Sync",
    detail: "Bidirectional multiplayer presence and conflict-free delta updates.",
    tone: "stone",
    iconKey: "globe",
  },
  {
    id: "webhooks",
    code: "10",
    title: "Webhooks",
    category: "Backend",
    metric: "Outbox Log",
    detail: "Signed HMAC verification paired with durable outbox delivery tables.",
    tone: "paper",
    iconKey: "webhook",
  },
  {
    id: "gsap",
    code: "11",
    title: "GSAP Motion",
    category: "Frontend",
    metric: "60fps Orbit",
    detail: "GPU-composited timelines synced tightly with ScrollTrigger boundaries.",
    tone: "ink",
    iconKey: "compass",
  },
  {
    id: "auth",
    code: "12",
    title: "RBAC Auth",
    category: "Infra",
    metric: "Zero-Trust",
    detail: "Scoped session tokens, signed cookies, and policy middleware enforcement.",
    tone: "stone",
    iconKey: "key",
  },
  {
    id: "docker",
    code: "13",
    title: "Docker CI",
    category: "Infra",
    metric: "Reproducible",
    detail: "Multi-stage container builds gated by automated lint and type checks.",
    tone: "paper",
    iconKey: "box",
  },
  {
    id: "telemetry",
    code: "14",
    title: "Telemetry",
    category: "Infra",
    metric: "p95 Traces",
    detail: "Structured logs and correlation IDs surfacing latency bottlenecks early.",
    tone: "ink",
    iconKey: "activity",
  },
  {
    id: "vitals",
    code: "15",
    title: "Web Vitals",
    category: "Frontend",
    metric: "Zero-CLS",
    detail: "Self-hosted variable fonts, vector plates, and responsive media ratios.",
    tone: "stone",
    iconKey: "gauge",
  },
  {
    id: "security",
    code: "16",
    title: "Edge Guard",
    category: "Infra",
    metric: "Validated",
    detail: "Schema-checked request payloads blocking malformed mutations at entry.",
    tone: "paper",
    iconKey: "shield",
  },
  {
    id: "graphql",
    code: "17",
    title: "REST / GraphQL",
    category: "Backend",
    metric: "Clean APIs",
    detail: "Cursor pagination, minimal projections, and predictable error shapes.",
    tone: "ink",
    iconKey: "code",
  },
  {
    id: "cli",
    code: "18",
    title: "DX Tooling",
    category: "Infra",
    metric: "Automated",
    detail: "Scripted migrations, seed scripts, and strict ESLint workspace guardrails.",
    tone: "stone",
    iconKey: "terminal",
  },
  {
    id: "git",
    code: "19",
    title: "Git Review",
    category: "Infra",
    metric: "Clean Diffs",
    detail: "Modular single-purpose functions and isolated reusable primitives.",
    tone: "paper",
    iconKey: "git",
  },
  {
    id: "edge",
    code: "20",
    title: "Edge Compute",
    category: "Backend",
    metric: "Low TTFB",
    detail: "Geo-replicated reads paired with localized stale-while-revalidate caching.",
    tone: "ink",
    iconKey: "cpu",
  },
];
