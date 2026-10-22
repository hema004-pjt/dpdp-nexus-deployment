import type { Metadata } from "next";
import { DataInventory } from "@/features/governance/DataInventory";

export const metadata: Metadata = { title: "Data Inventory" };

export default function InventoryPage() {
  return <DataInventory />;
}
