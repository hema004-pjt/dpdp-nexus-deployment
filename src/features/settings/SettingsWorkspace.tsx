"use client";

import { useState } from "react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox, Input, Select, Switch } from "@/components/ui/Field";
import { Notice, useToast } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { Tabs, TabPanel } from "@/components/ui/Tabs";
import { useTheme } from "@/components/providers/ThemeProvider";
import {
  getCurrentUserSync,
  getOrganisationSync,
  getTeamSync,
} from "@/services/organisationService";

import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

const demoOrganisation = getOrganisationSync();
const demoTeam = getTeamSync();
const demoUser = getCurrentUserSync();

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "organisation", label: "Organisation" },
  { id: "members", label: "Members & roles" },
  { id: "security", label: "Security" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy & retention" },
  { id: "integrations", label: "Integrations" },
  { id: "appearance", label: "Appearance" },
];

export function SettingsWorkspace() {
  const { push } = useToast();
  const { theme, setTheme } = useTheme();
  const reduced = useReducedMotionSafe();
  const [tab, setTab] = useState("profile");

  const [profile, setProfile] = useState({ name: demoUser.name, email: demoUser.email, title: "Privacy Lead" });
  const [org, setOrg] = useState({
    name: demoOrganisation.legalName,
    domain: demoOrganisation.primaryDomain,
    dpo: demoOrganisation.dataProtectionContact,
    grievance: demoOrganisation.grievanceContact,
  });
  const [notifications, setNotifications] = useState({
    assessmentComplete: true,
    criticalFinding: true,
    policyChange: true,
    overdueTask: true,
    weeklyDigest: false,
  });
  const [security, setSecurity] = useState({ mfa: true, sso: false, sessionTimeout: "30" });
  const [privacy, setPrivacy] = useState({
    evidenceRetention: "365",
    redactScreenshots: true,
    storeRawHtml: false,
  });
  const [accessibility, setAccessibility] = useState({ largerText: false, reduceMotion: reduced });

  const save = (area: string) =>
    push({ tone: "success", title: `${area} saved`, detail: "Held in this session only." });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Profile, organisation, members, security, notifications, privacy, integrations and appearance."
        meta={<DemoBadge label="Session-only changes" />}
      />

      <Notice tone="info">
        Nothing on this screen is persisted. Settings demonstrate the interface and the shape of the
        Stage 2 configuration API.
      </Notice>

      <Tabs items={TABS} value={tab} onChange={setTab} className="overflow-x-auto" />

      <TabPanel id="profile" active={tab === "profile"}>
        <Card className="mt-5">
          <CardHeader title="Profile" description="How you appear in this workspace." />
          <CardBody className="max-w-lg space-y-4">
            <Input label="Full name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            <Input label="Email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
            <Input label="Job title" value={profile.title} onChange={(e) => setProfile({ ...profile, title: e.target.value })} />
            <Select
              label="Language"
              options={[
                { value: "en-IN", label: "English (India)" },
                { value: "hi-IN", label: "हिन्दी (interface translation planned)" },
                { value: "te-IN", label: "తెలుగు (interface translation planned)" },
              ]}
              defaultValue="en-IN"
              hint="English (India) active. Scheduled 8th Schedule languages available."
            />
            <Button onClick={() => save("Profile")}>Save profile</Button>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="organisation" active={tab === "organisation"}>
        <Card className="mt-5">
          <CardHeader title="Organisation" description="Details used in reports and notices." />
          <CardBody className="max-w-lg space-y-4">
            <Input label="Legal name" value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} />
            <Input label="Primary domain" value={org.domain} onChange={(e) => setOrg({ ...org, domain: e.target.value })} />
            <Input label="Data protection contact" type="email" value={org.dpo} onChange={(e) => setOrg({ ...org, dpo: e.target.value })} />
            <Input label="Grievance contact" type="email" value={org.grievance} onChange={(e) => setOrg({ ...org, grievance: e.target.value })} />
            <div>
              <p className="text-eyebrow mb-2">Monitored domains</p>
              <div className="flex flex-wrap gap-1.5">
                {demoOrganisation.monitoredDomains.map((domain) => (
                  <Badge key={domain} tone="neutral">
                    {domain}
                  </Badge>
                ))}
              </div>
            </div>
            <Button onClick={() => save("Organisation")}>Save organisation</Button>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="members" active={tab === "members"}>
        <Card className="mt-5">
          <CardHeader
            title="Members and roles"
            description="Who can see and change what in this workspace."
            actions={<Button size="sm" variant="secondary" onClick={() => save("Invitation")}>Invite member</Button>}
          />
          <CardBody>
            <TableWrap>
              <Table>
                <TableCaption>Workspace members with role and department</TableCaption>
                <thead>
                  <tr>
                    <Th>Member</Th>
                    <Th>Role</Th>
                    <Th>Department</Th>
                    <Th>Access</Th>
                  </tr>
                </thead>
                <tbody>
                  {demoTeam.map((member) => (
                    <Tr key={member.id}>
                      <Td>
                        <span className="flex items-center gap-2.5">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-surface-inverse text-2xs font-bold text-ink-inverse">
                            {member.initials}
                          </span>
                          <span className="text-sm font-medium text-ink">{member.name}</span>
                        </span>
                      </Td>
                      <Td className="text-xs">{member.role}</Td>
                      <Td className="text-xs">{member.department}</Td>
                      <Td>
                        <Badge tone={member.id === demoUser.id ? "success" : "neutral"}>
                          {member.id === demoUser.id ? "Owner" : "Contributor"}
                        </Badge>
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableWrap>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="security" active={tab === "security"}>
        <Card className="mt-5">
          <CardHeader title="Security" description="Access controls for the workspace." />
          <CardBody className="max-w-lg space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">Require multi-factor authentication</p>
                <p className="mt-0.5 text-xs text-ink-tertiary">Applies to all members.</p>
              </div>
              <Switch
                label="Require multi-factor authentication"
                checked={security.mfa}
                onChange={(value) => setSecurity({ ...security, mfa: value })}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">Single sign-on</p>
                <p className="mt-0.5 text-xs text-ink-tertiary">Connected in Stage 2.</p>
              </div>
              <Switch
                label="Single sign-on"
                checked={security.sso}
                onChange={(value) => setSecurity({ ...security, sso: value })}
              />
            </div>
            <Select
              label="Session timeout"
              value={security.sessionTimeout}
              onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })}
              options={[
                { value: "15", label: "15 minutes" },
                { value: "30", label: "30 minutes" },
                { value: "60", label: "1 hour" },
                { value: "480", label: "8 hours" },
              ]}
            />
            <Button onClick={() => save("Security settings")}>Save security settings</Button>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="notifications" active={tab === "notifications"}>
        <Card className="mt-5">
          <CardHeader title="Notifications" description="What you want to hear about." />
          <CardBody className="max-w-lg space-y-4">
            <Checkbox label="Assessment completed" checked={notifications.assessmentComplete} onChange={(v) => setNotifications({ ...notifications, assessmentComplete: v })} />
            <Checkbox label="Critical finding detected" checked={notifications.criticalFinding} onChange={(v) => setNotifications({ ...notifications, criticalFinding: v })} />
            <Checkbox label="Privacy notice changed" checked={notifications.policyChange} onChange={(v) => setNotifications({ ...notifications, policyChange: v })} />
            <Checkbox label="Remediation task overdue" checked={notifications.overdueTask} onChange={(v) => setNotifications({ ...notifications, overdueTask: v })} />
            <Checkbox label="Weekly digest" description="A single summary instead of individual alerts." checked={notifications.weeklyDigest} onChange={(v) => setNotifications({ ...notifications, weeklyDigest: v })} />
            <Button onClick={() => save("Notification preferences")}>Save preferences</Button>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="privacy" active={tab === "privacy"}>
        <Card className="mt-5">
          <CardHeader
            title="Privacy and data retention"
            description="How Nexus itself handles the data it captures."
          />
          <CardBody className="max-w-lg space-y-5">
            <Notice tone="info">
              A privacy tool should hold itself to the standard it measures. These controls govern
              Nexus&apos;s own evidence store.
            </Notice>
            <Select
              label="Evidence retention"
              value={privacy.evidenceRetention}
              onChange={(e) => setPrivacy({ ...privacy, evidenceRetention: e.target.value })}
              options={[
                { value: "90", label: "90 days" },
                { value: "180", label: "180 days" },
                { value: "365", label: "12 months" },
                { value: "1095", label: "36 months" },
              ]}
              hint="Evidence older than this is deleted along with its hashes."
            />
            <Checkbox
              label="Redact detected personal data in screenshots"
              description="Mask values that classify as personal data before storing a capture."
              checked={privacy.redactScreenshots}
              onChange={(v) => setPrivacy({ ...privacy, redactScreenshots: v })}
            />
            <Checkbox
              label="Store raw HTML snapshots"
              description="Increases traceability but also increases what Nexus itself holds."
              checked={privacy.storeRawHtml}
              onChange={(v) => setPrivacy({ ...privacy, storeRawHtml: v })}
            />
            <Button onClick={() => save("Privacy settings")}>Save privacy settings</Button>
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="integrations" active={tab === "integrations"}>
        <Card className="mt-5">
          <CardHeader title="Integrations" description="Connected in later stages." />
          <CardBody className="grid gap-3 sm:grid-cols-2">
            {[
              ["Issue tracker", "Push remediation tasks into an existing backlog.", "Stage 3"],
              ["CI/CD", "Fail a build when a critical privacy check regresses.", "Stage 3"],
              ["Identity provider", "SSO and directory-based role assignment.", "Stage 2"],
              ["Consent platform", "Read recorded consent decisions for reconciliation.", "Stage 3"],
            ].map(([name, detail, stage]) => (
              <div key={name} className="rounded-lg border border-dashed border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{name}</p>
                  <Badge tone="neutral">{stage}</Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-tertiary">{detail}</p>
              </div>
            ))}
          </CardBody>
        </Card>
      </TabPanel>

      <TabPanel id="appearance" active={tab === "appearance"}>
        <Card className="mt-5">
          <CardHeader title="Appearance and accessibility" />
          <CardBody className="max-w-lg space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink">Theme</p>
                <p className="mt-0.5 text-xs text-ink-tertiary">
                  Currently {theme}. Both themes are contrast-tested independently.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant={theme === "light" ? "primary" : "secondary"} onClick={() => setTheme("light")}>
                  Light
                </Button>
                <Button size="sm" variant={theme === "dark" ? "primary" : "secondary"} onClick={() => setTheme("dark")}>
                  Dark
                </Button>
                <ThemeToggle />
              </div>
            </div>

            <Checkbox
              label="Larger interface text"
              description="Increases base type size across the workspace."
              checked={accessibility.largerText}
              onChange={(v) => setAccessibility({ ...accessibility, largerText: v })}
            />
            <Checkbox
              label="Reduce motion"
              description={
                reduced
                  ? "Your system already requests reduced motion — Nexus is honouring it."
                  : "Nexus follows your system preference automatically."
              }
              checked={accessibility.reduceMotion || reduced}
              disabled={reduced}
              onChange={(v) => setAccessibility({ ...accessibility, reduceMotion: v })}
            />
            <Button onClick={() => save("Appearance settings")}>Save appearance</Button>
          </CardBody>
        </Card>
      </TabPanel>
    </div>
  );
}
