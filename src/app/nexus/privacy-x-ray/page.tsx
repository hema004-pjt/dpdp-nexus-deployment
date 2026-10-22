import type { Metadata } from "next";
import { PrivacyXRay } from "@/features/xray/PrivacyXRay";

export const metadata: Metadata = { title: "Privacy X-Ray" };

export default function PrivacyXRayPage() {
  return <PrivacyXRay />;
}
