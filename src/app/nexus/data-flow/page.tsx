import type { Metadata } from "next";
import { DataFlowMap } from "@/features/dataflow/DataFlowMap";

export const metadata: Metadata = { title: "Data Flow" };

export default function DataFlowPage() {
  return <DataFlowMap />;
}
