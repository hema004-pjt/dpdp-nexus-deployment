"use client";

import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Feedback";
import { AreaTrend } from "@/components/viz/AreaTrend";
import { BarSeries } from "@/components/viz/BarSeries";
import { getResearchSeries } from "@/services/organisationService";

const { commonGaps, sectorTrends } = getResearchSeries();

export function RegulatoryResearchView() {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border-2 border-dashed border-risk-medium bg-risk-medium/8 px-5 py-4">
        <p className="text-2xs font-bold uppercase tracking-[0.16em] text-risk-medium">
          Prototype / Research View
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink">
          This screen is a design prototype exploring how privacy-preserving aggregate patterns could
          be presented. It does not represent, imply or involve access by, endorsement from, or any
          relationship with any government or regulatory authority. All figures are synthetic.
        </p>
      </div>

      <PageHeader
        eyebrow="Deliver"
        title="Aggregate Research View"
        description="Sector-level patterns computed from assessments, with no organisation identifiable in the output."
        meta={<Badge tone="medium">Synthetic aggregate data</Badge>}
      />

      <Notice tone="warning" title="Privacy-preserving by construction">
        Nothing on this screen identifies an organisation, a website or an individual. The
        demonstration figures are generated for this prototype and are not derived from real
        assessments.
      </Notice>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Sector posture trend"
            description="Median assessment score by sector, four quarters."
          />
          <CardBody>
            <AreaTrend
              series={sectorTrends}
              summary="All four synthetic sectors trend upward; education starts lowest at 49 and reaches 59."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Most common potential gaps"
            description="Share of assessed estates where the pattern was observed."
          />
          <CardBody>
            <BarSeries points={commonGaps} suffix="%" colorTokens={["--chart-1"]} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Consent maturity distribution" description="Synthetic distribution by band." />
          <CardBody>
            <BarSeries
              points={[
                { label: "Minimal (0–39)", value: 18 },
                { label: "Emerging (40–59)", value: 34 },
                { label: "Developing (60–74)", value: 29 },
                { label: "Mature (75–89)", value: 15 },
                { label: "Advanced (90+)", value: 4 },
              ]}
              suffix="%"
              colorTokens={["--chart-8", "--chart-1", "--chart-3", "--chart-6", "--chart-4"]}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Transparency maturity distribution" description="Synthetic distribution by band." />
          <CardBody>
            <BarSeries
              points={[
                { label: "Minimal (0–39)", value: 9 },
                { label: "Emerging (40–59)", value: 22 },
                { label: "Developing (60–74)", value: 37 },
                { label: "Mature (75–89)", value: 26 },
                { label: "Advanced (90+)", value: 6 },
              ]}
              suffix="%"
              colorTokens={["--chart-8", "--chart-1", "--chart-3", "--chart-6", "--chart-4"]}
            />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
