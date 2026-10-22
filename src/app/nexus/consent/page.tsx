import type { Metadata } from "next";
import { ConsentIntelligence } from "@/features/consent/ConsentIntelligence";

export const metadata: Metadata = { title: "Consent Intelligence" };

export default function ConsentPage() {
  return <ConsentIntelligence />;
}
