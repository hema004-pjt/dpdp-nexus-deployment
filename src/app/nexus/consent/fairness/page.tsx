import type { Metadata } from "next";
import { InterfaceFairness } from "@/features/consent/InterfaceFairness";

export const metadata: Metadata = { title: "Interface Fairness" };

export default function FairnessPage() {
  return <InterfaceFairness />;
}
