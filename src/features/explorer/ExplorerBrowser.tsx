"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";
import { EmptyState, Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { useService } from "@/hooks/useService";
import { listTopics } from "@/services/explorerService";
import { getFrameworksSync } from "@/services/ruleService";

import { titleCase } from "@/lib/format";
import type { ExplorerTopic } from "@/types";
import { cn } from "@/lib/cn";

const frameworks = getFrameworksSync();

type CategoryFilter = "all" | ExplorerTopic["category"];

const CATEGORIES: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "concept", label: "Concepts" },
  { value: "role", label: "Roles" },
  { value: "right", label: "Rights" },
  { value: "obligation", label: "Obligations" },
  { value: "process", label: "Process" },
];

export function ExplorerBrowser() {
  const { data, loading } = useService(() => listTopics(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const topics = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return topics.filter((topic) => {
      const matchesCategory = category === "all" || topic.category === category;
      const matchesQuery =
        !needle ||
        topic.term.toLowerCase().includes(needle) ||
        topic.shortDefinition.toLowerCase().includes(needle) ||
        topic.explanation.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [topics, query, category]);

  const selected = topics.find((topic) => topic.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-5">
      <Notice tone="warning" title="Reference content — not legal text">
        {frameworks[0].disclaimer} Entries are plain-language orientation written for this
        project. Read the Act and the official rules for authoritative wording.
      </Notice>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search terms, rights and obligations…"
            aria-label="Search DPDP Explorer"
            className="h-11 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-tertiary"
          />
        </div>
        <Segmented
          label="Filter by category"
          options={CATEGORIES}
          value={category}
          onChange={setCategory}
        />
      </div>

      {loading ? (
        <SkeletonBlock rows={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No entries match that search"
          description="Try a broader term such as consent, notice, retention or grievance."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <ul className="scrollbar-slim max-h-[560px] space-y-1 overflow-y-auto pr-1">
            {filtered.map((topic) => (
              <li key={topic.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(topic.id)}
                  aria-current={selected?.id === topic.id ? "true" : undefined}
                  className={cn(
                    "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
                    selected?.id === topic.id
                      ? "border-line-strong bg-subtle"
                      : "border-transparent hover:bg-subtle",
                  )}
                >
                  <span className="block text-sm font-medium text-ink">{topic.term}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-tertiary">
                    {topic.shortDefinition}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <Card>
              <CardBody className="space-y-4">
                <div>
                  <Badge tone="neutral">{titleCase(selected.category)}</Badge>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
                    {selected.term}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-secondary">{selected.shortDefinition}</p>
                </div>
                <p className="text-sm leading-relaxed text-ink">{selected.explanation}</p>
                {selected.relatedTermIds.length > 0 ? (
                  <div>
                    <p className="text-eyebrow">Related</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selected.relatedTermIds.map((id) => {
                        const related = topics.find((topic) => topic.id === id);
                        if (!related) return null;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setSelectedId(id)}
                            className="rounded-full border border-line bg-subtle px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                          >
                            {related.term}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </CardBody>
            </Card>
          ) : null}
        </div>
      )}
    </div>
  );
}
