"use client";

import { useState } from "react";
import { GitBranch, Play, TerminalSquare } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { runDomPrivacyScan } from "@/services/developerService";
import type { DevScanResult } from "@/services/developerService";

const TABS = [
  { id: "fields", label: "Data fields" },
  { id: "consent", label: "Consent controls" },
  { id: "network", label: "Third-party requests" },
  { id: "links", label: "Privacy links" },
];

export function DeveloperTools() {
  const [url, setUrl] = useState("https://shop.anvayaretail.in/checkout");
  const [result, setResult] = useState<DevScanResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("fields");

  const run = async () => {
    setBusy(true);
    const scan = await runDomPrivacyScan(url);
    setResult(scan);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Build"
        title="Nexus DevTools"
        description="Privacy checks in the shape a developer can act on: selectors, default states, request order and link presence."
        meta={<DemoBadge />}
      />

      <Card>
        <CardHeader title="DOM privacy scan" icon={<TerminalSquare className="h-4 w-4" />} />
        <CardBody>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Input
              label="Page to scan"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              wrapperClassName="flex-1"
              hint="Stage 1 returns the fixed demonstration page result regardless of the address."
            />
            <Button size="lg" loading={busy} onClick={() => void run()} iconLeft={<Play className="h-4 w-4" />}>
              Run scan
            </Button>
          </div>
        </CardBody>
      </Card>

      {result ? (
        <Card>
          <CardHeader
            title="Scan result"
            description={result.url}
            actions={<Badge tone="medium">Demonstration output</Badge>}
          />
          <CardBody>
            <Tabs items={TABS} value={tab} onChange={setTab} size="sm" />

            <TabPanel id="fields" active={tab === "fields"}>
              <TableWrap className="mt-4">
                <Table>
                  <TableCaption>Detected input fields and their classification</TableCaption>
                  <thead>
                    <tr>
                      <Th>Selector</Th>
                      <Th>Category</Th>
                      <Th>Required</Th>
                      <Th>Autocomplete</Th>
                      <Th>Note</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.fields.map((field) => (
                      <Tr key={field.selector}>
                        <Td className="font-mono text-2xs text-ink">{field.selector}</Td>
                        <Td className="text-xs font-medium text-ink">{field.category}</Td>
                        <Td className="text-xs">{field.required ? "Yes" : "No"}</Td>
                        <Td className="font-mono text-2xs">{field.autocomplete ?? "—"}</Td>
                        <Td className="text-xs">{field.note}</Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableWrap>
            </TabPanel>

            <TabPanel id="consent" active={tab === "consent"}>
              <ul className="mt-4 space-y-2">
                {result.consentControls.map((control) => (
                  <li key={control.selector} className="rounded-md border border-line bg-subtle p-3">
                    <p className="font-mono text-2xs text-ink-tertiary">{control.selector}</p>
                    <p className="mt-1 text-sm font-medium text-ink">{control.kind}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Default state: {control.defaultState}
                    </p>
                    <p className="mt-1 text-xs text-ink-tertiary">{control.note}</p>
                  </li>
                ))}
              </ul>
            </TabPanel>

            <TabPanel id="network" active={tab === "network"}>
              <ul className="mt-4 space-y-2">
                {result.thirdPartyRequests.map((request) => (
                  <li
                    key={request.host}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-subtle px-3 py-2.5"
                  >
                    <span className="font-mono text-xs text-ink">{request.host}</span>
                    <span className="flex items-center gap-2">
                      <Badge tone="neutral">{request.type}</Badge>
                      <Badge tone={request.preConsent ? "critical" : "success"} dot>
                        {request.preConsent ? "Fires pre-consent" : "Consent-gated"}
                      </Badge>
                    </span>
                  </li>
                ))}
              </ul>
            </TabPanel>

            <TabPanel id="links" active={tab === "links"}>
              <ul className="mt-4 space-y-2">
                {result.privacyLinks.map((link) => (
                  <li
                    key={link.text}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-subtle px-3 py-2.5"
                  >
                    <span className="text-sm text-ink">{link.text}</span>
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-2xs text-ink-tertiary">{link.href}</span>
                      <Badge tone={link.found ? "success" : "critical"} dot>
                        {link.found ? "Present" : "Missing"}
                      </Badge>
                    </span>
                  </li>
                ))}
              </ul>
            </TabPanel>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Integration placeholders"
          description="Planned surfaces. Nothing here is connected in Stage 1."
          icon={<GitBranch className="h-4 w-4" />}
        />
        <CardBody className="grid gap-3 sm:grid-cols-3">
          {[
            { name: "CI/CD gate", detail: "Fail a build when a critical privacy check regresses." },
            { name: "GitHub check", detail: "Post assessment deltas as a pull-request check." },
            { name: "Playwright suite", detail: "Run consent and form checks inside existing E2E tests." },
          ].map((item) => (
            <div key={item.name} className="rounded-lg border border-dashed border-line p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">{item.name}</p>
                <Badge tone="neutral">Stage 3</Badge>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-tertiary">{item.detail}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      <Notice tone="warning">
        DevTools output describes the demonstration page. Live DOM inspection arrives with the
        crawler in Stage 2 and the browser extension in Stage 3.
      </Notice>
    </div>
  );
}
