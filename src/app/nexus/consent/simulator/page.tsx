import type { Metadata } from "next";
import { ConsentSimulator } from "@/features/consent/ConsentSimulator";

export const metadata: Metadata = { title: "Consent Simulator" };

export default function ConsentSimulatorPage() {
  return <ConsentSimulator />;
}
