"use client";

import React from "react";
import dynamic from "next/dynamic";
import { NexusCore } from "@/features/landing/NexusCore";

const PrivacyGlobe3D = dynamic(
  () => import("@/components/viz/PrivacyGlobe3D").then((m) => m.PrivacyGlobe3D),
  {
    ssr: false,
    loading: () => <NexusCore />,
  }
);

export function ClientGlobeWrapper({ className = "" }: { className?: string }) {
  return <PrivacyGlobe3D className={className} />;
}
