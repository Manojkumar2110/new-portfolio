export interface ContactChannel {
  label: string;
  handle: string;
  href: string;
}

export interface Section7ContactData {
  eyebrow?: string;
  availabilityLabel: string;
  headline: string;
  description: string;
  email: string;
  phone?: string;
  location: string;
  responseTime: string;
  scopes: string[];
  timelines: string[];
  channels: ContactChannel[];
  guarantees: string[];
}

export const section7Data: Section7ContactData = {
  eyebrow: "",
  availabilityLabel: "Open for Gen AI & Full-Stack · 2026",
  headline: "Let's build Gen AI & full-stack systems that scale.",
  description:
    "Open to Generative AI products, RAG & conversational AI assistants, multi-tenant Next.js & Go SaaS platforms, and distributed backend engineering.",
  email: "harimanoj1991@gmail.com",
  phone: "+91 9342524005",
  location: "Namakkal, Tamil Nadu, India · IST (UTC+5:30)",
  responseTime: "Replies within 24h",
  scopes: [
    "Gen AI / LLM App",
    "Full-Stack SaaS",
    "Go Microservices",
    "RAG & AI Chatbot",
    "API & DB Architecture",
  ],
  timelines: ["Immediate", "2–4 Weeks", "Flexible"],
  channels: [
    {
      label: "GitHub",
      handle: "github.com/Manojkumar2110",
      href: "https://github.com/Manojkumar2110",
    },
    {
      label: "LinkedIn",
      handle: "linkedin.com/in/97-manojkumar",
      href: "https://linkedin.com/in/97-manojkumar",
    },
  ],
  guarantees: [
    "Gen AI chatbots, RAG workflows & LLM integration (Oracle GenAI certified)",
    "Multi-tenant Next.js 15, NestJS & Go microservices (Kafka, Redis, PostgreSQL)",
    "Sub-100ms APIs, KrakenD JWT/RBAC security & containerized shipping",
  ],
};
