import type { Metadata } from "next";
import { DeveloperTools } from "@/features/developer/DeveloperTools";

export const metadata: Metadata = { title: "Developer Tools" };

export default function DeveloperPage() {
  return <DeveloperTools />;
}
