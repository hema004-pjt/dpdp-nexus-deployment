import {
  Activity,
  AlertCircle,
  BookOpen,
  Bot,
  Clock,
  FileSearch,
  FileText,
  Landmark,
  LayoutGrid,
  Network,
  ScanSearch,
  Settings,
  Share2,
  Sliders,
  Store,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  badgeKey?: "findings" | "notifications";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const appNav: NavGroup[] = [
  {
    label: "Core Workspace",
    items: [
      {
        label: "Scan",
        href: routes.commandCentre,
        icon: ScanSearch,
        description: "Run a live website privacy assessment",
      },
      {
        label: "Dashboard",
        href: routes.dashboard,
        icon: LayoutGrid,
        description: "Score, risk, requirements and findings",
      },
      {
        label: "Evidence",
        href: routes.evidence,
        icon: FileSearch,
        description: "Inspect the evidence behind every result",
      },
      {
        label: "History",
        href: routes.history,
        icon: Activity,
        description: "Review previous assessments and trends",
      },
      {
        label: "Extension",
        href: routes.extension,
        icon: Store,
        description: "Quick privacy checks from your browser",
      },
    ],
  },
  {
    label: "Intelligence & Twin",
    items: [
      {
        label: "Compliance Twin",
        href: routes.dataFlow,
        icon: Network,
        description: "Observed data flow graph and system topology",
      },
      {
        label: "Consent Studio",
        href: routes.consent,
        icon: Sliders,
        description: "Consent posture, banner simulation and fairness",
      },
      {
        label: "Third Parties",
        href: routes.thirdParties,
        icon: Share2,
        description: "Observed external domains, trackers and sharing",
      },
      {
        label: "AI Agents",
        href: routes.agents,
        icon: Bot,
        description: "Modular privacy analysis and verification agents",
      },
    ],
  },
  {
    label: "Governance & Reports",
    items: [
      {
        label: "Findings",
        href: routes.findings,
        icon: AlertCircle,
        description: "Prioritised compliance gaps and technical observations",
        badgeKey: "findings",
      },
      {
        label: "Rules Explorer",
        href: routes.rules,
        icon: BookOpen,
        description: "DPDP statutory requirements and test criteria",
      },
      {
        label: "Audit Reports",
        href: routes.reports,
        icon: FileText,
        description: "Generate executive, technical and regulatory reports",
      },
      {
        label: "Data Retention",
        href: routes.retention,
        icon: Clock,
        description: "Retention schedules, storage lifetimes and gaps",
      },
      {
        label: "Regulatory Oversight",
        href: routes.regulatory,
        icon: Landmark,
        description: "Authorized regulatory dashboard and complaints oversight",
      },
    ],
  },
];

export const appFooterNav: NavItem[] = [
  { label: "Settings", href: routes.settings, icon: Settings },
];

export interface PublicNavItem {
  label: string;
  href?: string;
  children?: { label: string; href: string; description: string }[];
}

export const publicNav: PublicNavItem[] = [
  { label: "Platform", href: routes.platform },
  {
    label: "Solutions",
    children: [
      {
        label: "Privacy Intelligence",
        href: routes.solutionPrivacyIntelligence,
        description: "Automated assessment, evidence capture and findings",
      },
      {
        label: "Consent",
        href: routes.solutionConsent,
        description: "Consent posture, simulation and notice drafting",
      },
      {
        label: "For Organisations",
        href: routes.solutionOrganisations,
        description: "Posture, remediation and reporting for privacy teams",
      },
      {
        label: "For Citizens",
        href: routes.solutionCitizens,
        description: "Understand how a website appears to handle your data",
      },
    ],
  },
  { label: "DPDP Explorer", href: routes.publicExplorer },
  { label: "Download App", href: "/download" },
  { label: "Resources", href: routes.resources },
];

/** Flat list used by the command palette and the sitemap footer. */
export const allAppNavItems: NavItem[] = [
  ...appNav.flatMap((group) => group.items),
  ...appFooterNav,
];
