import type { Metadata } from "next";
import { RuleExplorer } from "@/features/rules/RuleExplorer";

export const metadata: Metadata = { title: "Rule Explorer" };

export default function RulesPage() {
  return <RuleExplorer />;
}
