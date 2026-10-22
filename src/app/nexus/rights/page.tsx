import type { Metadata } from "next";
import { RightsCentre } from "@/features/governance/RightsCentre";

export const metadata: Metadata = { title: "Rights Requests" };

export default function RightsPage() {
  return <RightsCentre />;
}
