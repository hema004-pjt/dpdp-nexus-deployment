import type { Metadata } from "next";
import { CitizenMode } from "@/features/citizen/CitizenMode";

export const metadata: Metadata = {
  title: "Citizen Mode",
  description:
    "A plain-language view of what a website appears to collect, why, who receives it, and what you can ask for.",
};

export default function CitizenPage() {
  return <CitizenMode />;
}
