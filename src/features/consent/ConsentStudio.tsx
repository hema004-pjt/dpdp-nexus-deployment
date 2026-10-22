"use client";

import { useState } from "react";
import { Copy, Download, GitCompare, RefreshCw, Save, Send, Wand2 } from "lucide-react";
import { AiDraftBadge, DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Textarea } from "@/components/ui/Field";
import { Notice, useToast } from "@/components/ui/Feedback";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { getNoticeVersionsSync } from "@/services/consentService";

import { downloadTextFile } from "@/lib/download";
import { formatDateTime, titleCase } from "@/lib/format";
import { generateNotice } from "@/services/consentService";
import type { ConsentNoticeDraft, ConsentStudioInput, NoticeVersion } from "@/types";

const demoNoticeVersions = getNoticeVersionsSync();

const VARIANTS: { id: keyof ConsentNoticeDraft; label: string }[] = [
  { id: "plainLanguage", label: "Plain language" },
  { id: "shortNotice", label: "Short notice" },
  { id: "detailedNotice", label: "Detailed notice" },
  { id: "mobileNotice", label: "Mobile notice" },
  { id: "bannerCopy", label: "Banner copy" },
];

const EMPTY: ConsentStudioInput = {
  dataCollected: "your name, delivery address and mobile number",
  purpose: "deliver your order and contact you about it",
  processingContext: "the Anvaya Retail checkout",
  userCategory: "customers placing an order",
  retention: "for as long as we are required to keep order records",
  withdrawal: "Privacy Preferences in the footer",
  contact: "privacy@anvayaretail.in",
};

export function ConsentStudio() {
  const { push } = useToast();
  const [input, setInput] = useState<ConsentStudioInput>(EMPTY);
  const [draft, setDraft] = useState<ConsentNoticeDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [variant, setVariant] = useState<keyof ConsentNoticeDraft>("plainLanguage");
  const [versions, setVersions] = useState<NoticeVersion[]>(demoNoticeVersions);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareWith, setCompareWith] = useState<string>(demoNoticeVersions[0].id);

  const update = <K extends keyof ConsentStudioInput>(key: K, value: string) =>
    setInput((current) => ({ ...current, [key]: value }));

  const generate = async () => {
    setBusy(true);
    const result = await generateNotice(input);
    setDraft(result);
    setBusy(false);
    push({ tone: "ai", title: "Draft generated", detail: "Human and legal review recommended." });
  };

  const save = () => {
    if (!draft) return;
    const version: NoticeVersion = {
      id: `nv_${Date.now()}`,
      label: `Studio draft — ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`,
      createdAt: new Date().toISOString(),
      status: "draft",
      draft,
    };
    setVersions((current) => [version, ...current]);
    push({ tone: "success", title: "Version saved", detail: "Stored in this session only." });
  };

  const compareTarget = versions.find((version) => version.id === compareWith);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consent"
        title="Consent Studio"
        description="Describe the processing once, then generate every variant you need — plain language, short, detailed, mobile and banner."
        meta={
          <>
            <DemoBadge />
            <AiDraftBadge />
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => setCompareOpen(true)}
              iconLeft={<GitCompare className="h-4 w-4" />}
              disabled={!draft}
            >
              Compare
            </Button>
            <Button onClick={() => void generate()} loading={busy} iconLeft={<Wand2 className="h-4 w-4" />}>
              {draft ? "Regenerate" : "Generate draft"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[400px_1fr]">
        <Card>
          <CardHeader title="Inputs" description="The facts the notice must communicate." />
          <CardBody className="space-y-4">
            <Textarea
              label="Data collected"
              rows={2}
              value={input.dataCollected}
              onChange={(event) => update("dataCollected", event.target.value)}
            />
            <Textarea
              label="Purpose"
              rows={2}
              value={input.purpose}
              onChange={(event) => update("purpose", event.target.value)}
            />
            <Input
              label="Processing context"
              value={input.processingContext}
              onChange={(event) => update("processingContext", event.target.value)}
            />
            <Input
              label="User category"
              value={input.userCategory}
              onChange={(event) => update("userCategory", event.target.value)}
            />
            <Input
              label="Retention approach"
              value={input.retention}
              onChange={(event) => update("retention", event.target.value)}
            />
            <Input
              label="Withdrawal mechanism"
              value={input.withdrawal}
              onChange={(event) => update("withdrawal", event.target.value)}
            />
            <Input
              label="Contact mechanism"
              type="email"
              value={input.contact}
              onChange={(event) => update("contact", event.target.value)}
            />
            <Button fullWidth onClick={() => void generate()} loading={busy} iconLeft={<Wand2 className="h-4 w-4" />}>
              Generate
            </Button>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Generated variants"
              description="Edit any variant directly. Changes stay in this session."
              actions={
                draft ? (
                  <div className="flex gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Copy current variant"
                      onClick={() => {
                        void navigator.clipboard?.writeText(draft[variant]);
                        push({ tone: "success", title: "Copied to clipboard" });
                      }}
                      iconLeft={<Copy className="h-3.5 w-3.5" />}
                    >
                      Copy
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        downloadTextFile(
                          "nexus-consent-draft.txt",
                          VARIANTS.map((item) => `## ${item.label}\n\n${draft[item.id]}`).join("\n\n"),
                        )
                      }
                      iconLeft={<Download className="h-3.5 w-3.5" />}
                    >
                      Export
                    </Button>
                  </div>
                ) : null
              }
            />
            <CardBody>
              {!draft ? (
                <div className="py-12 text-center">
                  <Wand2 className="mx-auto h-6 w-6 text-ink-tertiary" aria-hidden />
                  <p className="mt-3 text-sm text-ink-secondary">
                    Fill in the inputs and generate to see all five variants.
                  </p>
                </div>
              ) : (
                <>
                  <Tabs
                    items={VARIANTS.map((item) => ({ id: item.id, label: item.label }))}
                    value={variant}
                    onChange={(id) => setVariant(id as keyof ConsentNoticeDraft)}
                    size="sm"
                  />
                  {VARIANTS.map((item) => (
                    <TabPanel key={item.id} id={item.id} active={variant === item.id}>
                      <Textarea
                        label={item.label}
                        rows={item.id === "detailedNotice" ? 12 : 5}
                        value={draft[item.id]}
                        onChange={(event) =>
                          setDraft({ ...draft, [item.id]: event.target.value })
                        }
                        wrapperClassName="mt-4"
                      />
                    </TabPanel>
                  ))}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" onClick={save} iconLeft={<Save className="h-3.5 w-3.5" />}>
                      Save version
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void generate()}
                      iconLeft={<RefreshCw className="h-3.5 w-3.5" />}
                    >
                      Regenerate
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "info",
                          title: "Sent for review",
                          detail: "Review routing is wired to the interface only in Stage 1.",
                        })
                      }
                      iconLeft={<Send className="h-3.5 w-3.5" />}
                    >
                      Send for review
                    </Button>
                  </div>
                  <Notice tone="ai" className="mt-4">
                    AI-assisted draft — human and legal review recommended before publication.
                  </Notice>
                </>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Saved versions" description="Drafts in this workspace." />
            <CardBody>
              <ul className="space-y-2">
                {versions.map((version) => (
                  <li
                    key={version.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-subtle px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{version.label}</p>
                      <p className="mt-0.5 text-2xs text-ink-tertiary">
                        {formatDateTime(version.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          version.status === "approved"
                            ? "success"
                            : version.status === "in_review"
                              ? "medium"
                              : "neutral"
                        }
                      >
                        {titleCase(version.status)}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setDraft(version.draft);
                          push({ tone: "info", title: "Version loaded into the editor" });
                        }}
                      >
                        Load
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>

      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare drafts"
        description="Current editor draft against a saved version."
        size="xl"
        footer={
          <Button variant="secondary" onClick={() => setCompareOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="mb-4">
          <label htmlFor="compare-select" className="mb-1.5 block text-xs font-medium text-ink-secondary">
            Compare against
          </label>
          <select
            id="compare-select"
            value={compareWith}
            onChange={(event) => setCompareWith(event.target.value)}
            className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink"
          >
            {versions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-eyebrow mb-2">Current draft</p>
            <p className="whitespace-pre-line rounded-md border border-line bg-subtle p-3 text-xs leading-relaxed text-ink">
              {draft?.[variant] ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-eyebrow mb-2">{compareTarget?.label}</p>
            <p className="whitespace-pre-line rounded-md border border-line bg-subtle p-3 text-xs leading-relaxed text-ink">
              {compareTarget?.draft[variant] ?? "—"}
            </p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
