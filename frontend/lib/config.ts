/**
 * Domain configuration for the Video Context Graph
 */

export const DOMAIN = {
  id: "karpathy-graph",
  name: "Karpathy Context Graph",
  description:
    "Years of Andrej Karpathy's talks as one knowledge graph — TwelveLabs watches every clip; OpenAI extracts dated claims, analogies, and concepts; Neo4j connects where his thinking evolved or contradicts itself.",
  tagline: "Ask him anything — across time",
};

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export const NODE_COLORS: Record<string, string> = {
  Video: "#8b5cf6",
  Segment: "#0ea5e9",
  Entity: "#f59e0b",
  Topic: "#10b981",
  Person: "#22c55e",
  Organization: "#3b82f6",
  Location: "#a855f7",
  Object: "#eab308",
  Claim: "#ef4444",
  Analogy: "#ec4899",
};

export const NODE_SIZES: Record<string, number> = {
  Video: 34,
  Segment: 20,
  Entity: 22,
  Topic: 22,
  Claim: 26,
  Analogy: 24,
};

export const DEFAULT_CYPHER = `MATCH (v:Video)-[r:HAS_SEGMENT]->(s:Segment) RETURN v, r, s LIMIT 100`;

export const SCHEMA_NODE_SIZE = 30;
export const SCHEMA_REL_COLOR = "#94a3b8";

export interface GraphData {
  results: Record<string, unknown>[];
}

export interface DemoScenario {
  name: string;
  prompts: string[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    name: "Contradictions",
    prompts: [
      "Where does Karpathy disagree with himself across the years?",
      "How did his stance on AGI timelines change over time?",
    ],
  },
  {
    name: "Concept evolution",
    prompts: [
      "How did Software 2.0 become Software 3.0?",
      "Which concepts evolved out of earlier ones?",
    ],
  },
  {
    name: "Analogies",
    prompts: [
      "What analogies does Karpathy reuse across videos, and where?",
      "How does he explain what LLMs are?",
    ],
  },
];
