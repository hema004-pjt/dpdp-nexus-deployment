import type { Organisation, User, Session } from "@/types";

/**
 * THE DEMO ORGANISATION
 * -------------------------------------------------------------
 * Every screen in Stage 1 describes this one fictional company and
 * this one assessment. Nothing is randomised at render time.
 */
export const demoOrganisation: Organisation = {
  id: "org_anvaya",
  name: "Anvaya Retail",
  legalName: "Anvaya Retail Private Limited",
  sector: "Consumer Retail & E-Commerce",
  size: "501-2000",
  primaryDomain: "anvayaretail.in",
  headquarters: "Hyderabad, Telangana, India",
  dataProtectionContact: "privacy@anvayaretail.in",
  grievanceContact: "grievance@anvayaretail.in",
  postureScore: 78,
  postureBand: "moderate",
  postureConfidence: 0.82,
  lastAssessmentAt: "2026-07-27T18:40:00+05:30",
  monitoredDomains: [
    "www.anvayaretail.in",
    "shop.anvayaretail.in",
    "care.anvayaretail.in",
    "careers.anvayaretail.in",
  ],
};

export const demoUser: User = {
  id: "usr_meera",
  name: "Meera Raghavan",
  email: "meera.raghavan@anvayaretail.in",
  role: "privacy_professional",
  organisationId: demoOrganisation.id,
  avatarInitials: "MR",
  createdAt: "2026-02-11T10:00:00+05:30",
};

export const demoSession: Session = {
  user: demoUser,
  organisation: demoOrganisation,
  issuedAt: "2026-07-28T08:55:00+05:30",
  demo: true,
};

export const demoTeam = [
  { id: "usr_meera", name: "Meera Raghavan", role: "Privacy Lead", department: "Privacy Office", initials: "MR" },
  { id: "usr_ajay", name: "Ajay Menon", role: "Compliance Officer", department: "Legal & Compliance", initials: "AM" },
  { id: "usr_sneha", name: "Sneha Kulkarni", role: "Frontend Engineer", department: "Digital Engineering", initials: "SK" },
  { id: "usr_faraz", name: "Faraz Qureshi", role: "Security Engineer", department: "Information Security", initials: "FQ" },
  { id: "usr_divya", name: "Divya Prasad", role: "Legal Counsel", department: "Legal & Compliance", initials: "DP" },
  { id: "usr_rohit", name: "Rohit Bansal", role: "Growth & Martech", department: "Marketing", initials: "RB" },
  { id: "usr_kavya", name: "Kavya Iyer", role: "Internal Auditor", department: "Risk & Audit", initials: "KI" },
];

export const departments = [
  "Privacy Office",
  "Legal & Compliance",
  "Digital Engineering",
  "Information Security",
  "Marketing",
  "Customer Care",
  "Risk & Audit",
];
