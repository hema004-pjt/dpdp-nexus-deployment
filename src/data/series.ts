import type { HeatCell, MultiSeries, SeriesPoint } from "@/types";

/** All chart data is fixed. Nothing is randomised at render time. */

export const postureTrend: MultiSeries[] = [
  {
    name: "Overall posture",
    colorToken: "--chart-1",
    points: [
      { label: "Aug", value: 58 }, { label: "Sep", value: 61 }, { label: "Oct", value: 60 },
      { label: "Nov", value: 64 }, { label: "Dec", value: 66 }, { label: "Jan", value: 65 },
      { label: "Feb", value: 69 }, { label: "Mar", value: 71 }, { label: "Apr", value: 70 },
      { label: "May", value: 73 }, { label: "Jun", value: 74 }, { label: "Jul", value: 78 },
    ],
  },
  {
    name: "Consent posture",
    colorToken: "--chart-2",
    points: [
      { label: "Aug", value: 44 }, { label: "Sep", value: 46 }, { label: "Oct", value: 47 },
      { label: "Nov", value: 49 }, { label: "Dec", value: 52 }, { label: "Jan", value: 51 },
      { label: "Feb", value: 54 }, { label: "Mar", value: 56 }, { label: "Apr", value: 57 },
      { label: "May", value: 58 }, { label: "Jun", value: 59 }, { label: "Jul", value: 61 },
    ],
  },
  {
    name: "Transparency posture",
    colorToken: "--chart-3",
    points: [
      { label: "Aug", value: 62 }, { label: "Sep", value: 63 }, { label: "Oct", value: 66 },
      { label: "Nov", value: 68 }, { label: "Dec", value: 68 }, { label: "Jan", value: 70 },
      { label: "Feb", value: 71 }, { label: "Mar", value: 72 }, { label: "Apr", value: 74 },
      { label: "May", value: 74 }, { label: "Jun", value: 76 }, { label: "Jul", value: 77 },
    ],
  },
];

export const riskDistribution: SeriesPoint[] = [
  { label: "Critical", value: 3 },
  { label: "High", value: 7 },
  { label: "Medium", value: 7 },
  { label: "Low", value: 3 },
];

export const findingsByCategory: SeriesPoint[] = [
  { label: "Consent", value: 4 },
  { label: "Transparency", value: 5 },
  { label: "Interface Fairness", value: 3 },
  { label: "Third Parties", value: 3 },
  { label: "Retention", value: 2 },
  { label: "Security", value: 2 },
  { label: "Rights", value: 1 },
  { label: "Grievance", value: 1 },
  { label: "Children", value: 1 },
];

export const consentMaturity: SeriesPoint[] = [
  { label: "Clarity", value: 68 },
  { label: "Specificity", value: 44 },
  { label: "Symmetry", value: 38 },
  { label: "Granularity", value: 41 },
  { label: "Withdrawal", value: 29 },
  { label: "Record", value: 72 },
];

export const remediationProgress: SeriesPoint[] = [
  { label: "Detected", value: 3 },
  { label: "Assigned", value: 4 },
  { label: "In Progress", value: 3 },
  { label: "Review", value: 1 },
  { label: "Verified", value: 2 },
  { label: "Closed", value: 1 },
];

export const agentConfidence: SeriesPoint[] = [
  { label: "Crawler", value: 96 },
  { label: "Evidence", value: 94 },
  { label: "Security", value: 88 },
  { label: "Third Party", value: 86 },
  { label: "Grievance", value: 84 },
  { label: "Consent", value: 81 },
  { label: "Notice", value: 78 },
  { label: "Interface", value: 74 },
  { label: "Rights", value: 69 },
  { label: "Retention", value: 62 },
  { label: "Children", value: 57 },
];

export const postureSegments = [
  { id: "consent", label: "Consent", score: 61, findings: 4, colorToken: "--chart-1" },
  { id: "transparency", label: "Transparency", score: 77, findings: 5, colorToken: "--chart-3" },
  { id: "rights", label: "Rights", score: 66, findings: 1, colorToken: "--chart-2" },
  { id: "retention", label: "Retention", score: 58, findings: 2, colorToken: "--chart-5" },
  { id: "security", label: "Security", score: 72, findings: 2, colorToken: "--chart-8" },
  { id: "children", label: "Children", score: 84, findings: 1, colorToken: "--chart-6" },
  { id: "grievance", label: "Grievance", score: 81, findings: 1, colorToken: "--chart-4" },
  { id: "third_parties", label: "Third Parties", score: 54, findings: 3, colorToken: "--chart-7" },
];

export const complianceHeatmap: HeatCell[] = (() => {
  const domains = ["www", "shop", "care", "careers"];
  const areas = ["Consent", "Transparency", "Rights", "Retention", "Security", "Third Parties"];
  const matrix: number[][] = [
    [38, 62, 60, 54, 74, 44],
    [34, 58, 55, 50, 66, 38],
    [64, 70, 68, 46, 52, 72],
    [82, 79, 74, 80, 86, 88],
  ];
  const cells: HeatCell[] = [];
  domains.forEach((domain, r) => {
    areas.forEach((area, c) => {
      cells.push({ row: domain, column: area, value: matrix[r][c] });
    });
  });
  return cells;
})();

export const heatmapRows = ["www", "shop", "care", "careers"];
export const heatmapColumns = ["Consent", "Transparency", "Rights", "Retention", "Security", "Third Parties"];

export const evidenceTimeline: SeriesPoint[] = [
  { label: "18:06", value: 2 }, { label: "18:10", value: 9 }, { label: "18:14", value: 17 },
  { label: "18:18", value: 28 }, { label: "18:22", value: 41 }, { label: "18:26", value: 54 },
  { label: "18:30", value: 63 }, { label: "18:34", value: 71 }, { label: "18:38", value: 79 },
  { label: "18:40", value: 83 },
];

export const departmentLoad: SeriesPoint[] = [
  { label: "Digital Engineering", value: 4 },
  { label: "Legal & Compliance", value: 4 },
  { label: "Marketing", value: 3 },
  { label: "Information Security", value: 2 },
  { label: "Privacy Office", value: 1 },
];

/** Aggregate, privacy-preserving demonstration figures for the research view. */
export const sectorTrends: MultiSeries[] = [
  {
    name: "Retail & e-commerce",
    colorToken: "--chart-1",
    points: [
      { label: "Q3 25", value: 58 }, { label: "Q4 25", value: 61 },
      { label: "Q1 26", value: 64 }, { label: "Q2 26", value: 68 },
    ],
  },
  {
    name: "Financial services",
    colorToken: "--chart-2",
    points: [
      { label: "Q3 25", value: 66 }, { label: "Q4 25", value: 70 },
      { label: "Q1 26", value: 73 }, { label: "Q2 26", value: 76 },
    ],
  },
  {
    name: "Health & wellness",
    colorToken: "--chart-4",
    points: [
      { label: "Q3 25", value: 54 }, { label: "Q4 25", value: 56 },
      { label: "Q1 26", value: 60 }, { label: "Q2 26", value: 63 },
    ],
  },
  {
    name: "Education",
    colorToken: "--chart-3",
    points: [
      { label: "Q3 25", value: 49 }, { label: "Q4 25", value: 52 },
      { label: "Q1 26", value: 55 }, { label: "Q2 26", value: 59 },
    ],
  },
];

export const commonGaps: SeriesPoint[] = [
  { label: "Tags fire before consent", value: 71 },
  { label: "Withdrawal not self-service", value: 64 },
  { label: "Purposes bundled", value: 58 },
  { label: "Retention mismatch", value: 47 },
  { label: "Recipients undisclosed", value: 43 },
  { label: "No correction path", value: 39 },
];
