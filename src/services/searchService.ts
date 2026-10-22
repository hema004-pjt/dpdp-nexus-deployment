import { allAppNavItems } from "@/config/nav";
import { routes } from "@/config/routes";
import { demoEvidence } from "@/data/evidence";
import { demoFindings } from "@/data/findings";
import { demoThirdParties } from "@/data/governance";
import { demoExplorerTopics } from "@/data/platform";
import { demoDataFields } from "@/data/xray";
import { CATEGORY_LABEL, SEVERITY_LABEL } from "@/lib/format";
import type { SearchResult } from "@/types";

/** A flat, in-memory index. STAGE 2 → GET endpoints.search.query */
function buildIndex(): SearchResult[] {
  const results: SearchResult[] = [];

  allAppNavItems.forEach((item) => {
    results.push({
      id: `nav:${item.href}`,
      label: item.label,
      detail: item.description ?? "Open this workspace",
      href: item.href,
      group: "Navigate",
    });
  });

  demoFindings.forEach((finding) => {
    results.push({
      id: `finding:${finding.id}`,
      label: finding.title,
      detail: `${SEVERITY_LABEL[finding.severity]} · ${CATEGORY_LABEL[finding.category]} · confidence ${finding.confidence.toFixed(2)}`,
      href: routes.finding(finding.id),
      group: "Findings",
    });
  });

  demoDataFields.forEach((field) => {
    results.push({
      id: `field:${field.id}`,
      label: `${field.label} — ${field.discoveredOn}`,
      detail: field.observedContext,
      href: routes.xray,
      group: "Privacy X-Ray",
    });
  });

  demoThirdParties.forEach((party) => {
    results.push({
      id: `tp:${party.id}`,
      label: party.name,
      detail: `${party.host} · ${party.dataObserved.join(", ")}`,
      href: routes.thirdParties,
      group: "Third Parties",
    });
  });

  demoEvidence.forEach((item) => {
    results.push({
      id: `evidence:${item.id}`,
      label: `${item.id} — ${item.title}`,
      detail: item.excerpt,
      href: routes.evidence,
      group: "Evidence",
    });
  });

  demoExplorerTopics.forEach((topic) => {
    results.push({
      id: `topic:${topic.id}`,
      label: topic.term,
      detail: topic.shortDefinition,
      href: routes.appExplorer,
      group: "DPDP Explorer",
    });
  });

  return results;
}

const INDEX = buildIndex();

/**
 * Natural-language style search. Phrases in the query are expanded into
 * keywords before matching, so "show pages collecting location" reaches
 * the location data field even though those words are not adjacent.
 */
const SYNONYMS: Record<string, string[]> = {
  location: ["location", "geolocation", "stores"],
  phone: ["phone", "mobile", "number"],
  unresolved: ["open", "assigned", "in_progress", "review"],
  consent: ["consent", "banner", "cookie"],
  "high-confidence": ["0.9", "0.8"],
  tracker: ["analytics", "advertising", "pixel", "replay"],
  children: ["children", "child", "age"],
};

function expand(query: string): string[] {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9.\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1);
  const expanded = new Set(words);
  words.forEach((word) => {
    const extra = SYNONYMS[word];
    if (extra) extra.forEach((term) => expanded.add(term));
  });
  return Array.from(expanded);
}

export function search(query: string, limit = 12): SearchResult[] {
  const terms = expand(query);
  if (terms.length === 0) {
    return INDEX.filter((item) => item.group === "Navigate").slice(0, limit);
  }
  const scored = INDEX.map((item) => {
    const haystack = `${item.label} ${item.detail} ${item.group}`.toLowerCase();
    let score = 0;
    terms.forEach((term) => {
      if (haystack.includes(term)) score += term.length > 4 ? 3 : 2;
      if (item.label.toLowerCase().includes(term)) score += 3;
    });
    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((entry) => entry.item);
}

export const exampleQueries = [
  "Show pages collecting location.",
  "Find unresolved consent findings.",
  "Show high-confidence risks.",
  "Which third parties receive an identifier?",
  "Open the evidence vault.",
];
