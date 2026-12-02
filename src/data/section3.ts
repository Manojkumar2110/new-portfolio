import type { Dish } from "@/components/ui/dish-orbit-carousel";

/**
 * Core engineering tech stack showcased in Section 3 (<DishOrbitCarousel />).
 * Each technology uses a transparent brand PNG framed inside the circular orbital medallion.
 */
export const section3Stack: Dish[] = [
  {
    eyebrow: "#1 Intelligence Layer · LLMs + Agents",
    title: "Applied",
    subtitle: "AI Systems",
    label: "AI Systems",
    logo: "/images/tech/ai.png",
    visual: "system",
    alt: "AI Engineering emblem",
    rating: 9.7,
    ratingScaleLabel: "Practical AI integration depth out of 10",
    chef: "AI & LLM Engineering",
    kitchen: "Agents · RAG · Structured Outputs",
    description:
      "Designing context-aware copilots, hybrid retrieval pipelines, and schema-safe agent workflows wired directly into interactive web products.",
    likes: 164,
    ingredients: [
      "Prompt Architecture",
      "RAG Pipelines",
      "Tool Calling",
      "Vector Search",
      "Streaming UI",
      "Schema Guardrails",
    ],
    accent: "#f7b8a8",
    details: {
      challenge:
        "Embedding reliable AI capabilities inside live production applications without unpredictable latency, hallucinated schemas, or broken UX states.",
      solution:
        "Pair strict typed tool contracts and hybrid retrieval context compression with cancellable server streaming and predictable fallback chains.",
      outcome:
        "Deterministic structured outputs and responsive AI assistants that speed up user workflows across search, triage, and automation.",
      highlights: [
        "Typed JSON schema validation guarding every model tool boundary",
        "Hybrid semantic + keyword retrieval eliminating redundant prompt bloat",
        "Progressive server-streamed responses with clean error recovery",
      ],
    },
  },
  {
    eyebrow: "#2 UI Architecture · Interactive Components",
    title: "Reactive",
    subtitle: "React UI",
    label: "React",
    logo: "/images/tech/react.png",
    visual: "commerce",
    alt: "React logo",
    rating: 9.9,
    ratingScaleLabel: "UI architecture fluency out of 10",
    chef: "Component Systems & State",
    kitchen: "Hooks · Concurrent UI · Accessibility",
    description:
      "Architecting modular, accessible client interfaces with clean state boundaries, fluid interactions, and deterministic TypeScript contracts.",
    likes: 188,
    ingredients: [
      "React 19",
      "TypeScript",
      "Custom Hooks",
      "Motion / GSAP",
      "Tailwind CSS",
      "WAI-ARIA",
    ],
    accent: "#bce2ec",
    details: {
      challenge:
        "Delivering expressive desktop-first and mobile-responsive interfaces while keeping component trees clean, accessible, and jank-free.",
      solution:
        "Build small single-purpose UI primitives driven by typed props, localized state hooks, memoized transforms, and keyboard/reduced-motion safety.",
      outcome:
        "High-craft interactive surfaces with zero hydration drift and predictable behavior across desktop and compact mobile screens.",
      highlights: [
        "Strict TypeScript component contracts across state and event flows",
        "Clean separation of orchestration hooks and reusable UI primitives",
        "WCAG-aware focus states, ARIA semantics, and reduced-motion fallbacks",
      ],
    },
  },
  {
    eyebrow: "#3 Full-Stack Web · App Router & SSR",
    title: "Full-Stack",
    subtitle: "Next.js",
    label: "Next.js",
    logo: "/images/tech/nextjs.png",
    visual: "realtime",
    alt: "Next.js logo",
    rating: 9.9,
    ratingScaleLabel: "App Router & full-stack proficiency out of 10",
    chef: "SSR, Routing & Server Boundaries",
    kitchen: "App Router · RSC · Web Performance",
    description:
      "Shipping fast, SEO-ready full-stack web applications using React Server Components, typed route handlers, and tokenized design systems.",
    likes: 192,
    ingredients: [
      "Next.js 16",
      "App Router",
      "Server Components",
      "Route Handlers",
      "shadcn/ui",
      "Core Web Vitals",
    ],
    accent: "#dbd1ec",
    details: {
      challenge:
        "Balancing instant first-paint performance, SEO metadata, and rich client interactivity without shipping oversized JavaScript bundles.",
      solution:
        "Keep layout shells and data loading server-rendered by default while isolating interactive controls inside lean, well-typed client islands.",
      outcome:
        "Snappy route navigation, zero cumulative layout shift, and seamless TypeScript sharing between backend routes and frontend UI.",
      highlights: [
        "Disciplined server/client boundaries keeping client JS lean",
        "Metadata, font loading, and asset optimization out of the box",
        "End-to-end typed DTO flows from database layer to rendered view",
      ],
    },
  },
  {
    eyebrow: "#4 Systems Backend · Concurrency & APIs",
    title: "Concurrent",
    subtitle: "Go Backend",
    label: "Go",
    logo: "/images/tech/go.png",
    visual: "workflow",
    alt: "Go programming language logo",
    rating: 9.6,
    ratingScaleLabel: "Backend systems fluency out of 10",
    chef: "High-Throughput Services",
    kitchen: "Goroutines · REST / gRPC · Worker Pools",
    description:
      "Building low-latency microservices, async worker pipelines, and lightweight compiled APIs powered by goroutines and explicit error handling.",
    likes: 154,
    ingredients: [
      "Go (Golang)",
      "Goroutines",
      "net/http / gRPC",
      "Worker Pools",
      "PostgreSQL",
      "Docker",
    ],
    accent: "#b9e1ef",
    details: {
      challenge:
        "Handling high-concurrency webhook ingestion, queue workers, and network-bound APIs with low memory overhead and predictable p95 latency.",
      solution:
        "Design bounded worker pools with context timeout propagation, clean interface packages, pooled database connections, and structured logging.",
      outcome:
        "Fast container startup, clean single-binary deployments, and reliable concurrency without thread bloat or surprise GC pauses.",
      highlights: [
        "Context-driven cancellation and graceful worker shutdown handling",
        "Lightweight HTTP/gRPC endpoints with strict request validation",
        "Channel-coordinated pipelines for resilient background task processing",
      ],
    },
  },
  {
    eyebrow: "#5 Core Systems · OOP & Service Scale",
    title: "Enterprise",
    subtitle: "Java Core",
    label: "Java",
    logo: "/images/tech/java.png",
    visual: "analytics",
    alt: "Java logo",
    rating: 9.7,
    ratingScaleLabel: "Backend engineering fluency out of 10",
    chef: "Object-Oriented & Service Systems",
    kitchen: "Core Java · Spring Boot · SQL",
    description:
      "Engineering strongly typed backend services, domain-driven business logic, and reliable relational persistence built for maintainability.",
    likes: 171,
    ingredients: [
      "Core Java",
      "Spring Boot",
      "REST APIs",
      "JPA / SQL",
      "Design Patterns",
      "JUnit",
    ],
    accent: "#f5c5b4",
    details: {
      challenge:
        "Structuring complex business domains, transactional consistency, and multi-module backend codebases so features scale safely over time.",
      solution:
        "Apply layered domain architecture (controllers, services, repositories), immutable DTO boundaries, and ACID database transactions.",
      outcome:
        "Maintainable, thoroughly testable backend services with strong type safety and dependable relational data integrity.",
      highlights: [
        "SOLID service layering with explicit request/response contracts",
        "Relational schema indexing and transactional safety via JPA / SQL",
        "Modular unit and integration test suites guarding core business logic",
      ],
    },
  },
];
