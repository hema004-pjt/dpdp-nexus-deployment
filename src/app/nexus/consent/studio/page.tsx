import type { Metadata } from "next";
import { ConsentStudio } from "@/features/consent/ConsentStudio";

export const metadata: Metadata = { title: "Consent Studio" };

export default function ConsentStudioPage() {
  return <ConsentStudio />;
}
