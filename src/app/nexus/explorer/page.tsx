import type { Metadata } from "next";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { ExplorerBrowser } from "@/features/explorer/ExplorerBrowser";

export const metadata: Metadata = { title: "DPDP Explorer" };

export default function AppExplorerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Build"
        title="DPDP Explorer"
        description="Plain-language orientation on the concepts, roles, rights and obligations that findings and rules refer to."
        meta={<DemoBadge label="Reference content" />}
      />
      <ExplorerBrowser />
    </div>
  );
}
