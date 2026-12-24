"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Download,
  Smartphone,
  Chrome,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileArchive,
  Layers,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function DownloadPage() {
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");

  useEffect(() => {
    fetch("/health")
      .then((res) => {
        if (res.ok) setBackendStatus("online");
        else setBackendStatus("offline");
      })
      .catch(() => setBackendStatus("offline"));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald/20 bg-emerald/10 px-3 py-1 text-xs font-medium text-emerald mb-4">
          <ShieldCheck className="h-4 w-4" /> DPDP Nexus Enterprise Ecosystem
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Download DPDP Nexus Packages
        </h1>
        <p className="mt-3 text-base text-ink-secondary max-w-2xl mx-auto">
          Production packages for Android, Google Chrome, Microsoft Edge, and self-hosted on-premise deployments.
        </p>

        {/* Backend Connectivity Status */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs">
          <span className="text-ink-secondary">Engine Status:</span>
          {backendStatus === "checking" && (
            <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 text-ink-secondary">
              Probing engine...
            </span>
          )}
          {backendStatus === "online" && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald/10 text-emerald font-semibold px-2 py-0.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Engine Active (Port 8000)
            </span>
          )}
          {backendStatus === "offline" && (
            <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 text-amber-600 font-semibold px-2 py-0.5">
              <AlertCircle className="h-3.5 w-3.5" /> Engine Offline (Run START-ALL.bat)
            </span>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* Android APK Card */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald/10 text-emerald">
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Android Mobile App (APK)</h2>
                <p className="text-xs text-ink-secondary">v4.1.0 • 1.68 MB • Signed (v1/v2/v3)</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Standalone mobile app with 5 native tabs (Scan, Dashboard, Evidence, History, Engine). Features local rule engine fallback and LAN sync.
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>Zero redirect — opens directly into native mobile UI</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>HTTP cleartext enabled for local LAN connectivity</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>Runs standalone even when laptop is offline</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <a
              href="/download/dpdp-nexus.apk"
              download="dpdp-nexus.apk"
              className="w-full inline-block"
            >
              <Button size="lg" variant="primary" className="w-full" iconLeft={<Download className="h-4 w-4" />}>
                Download Android APK (Direct)
              </Button>
            </a>
          </div>
        </div>

        {/* Browser Extension Card */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Chrome className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Browser Extension (MV3)</h2>
                <p className="text-xs text-ink-secondary">Chrome & Edge • 28 KB • Service Worker Ready</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Inspect any active website with 1-click while browsing. Features background service worker, right-click context menu, and configurable settings.
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Manifest V3 compliant (Chrome 88+, Edge 88+)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Includes background.js, content.js, and options.html</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Load directly via chrome://extensions ("Load Unpacked")</span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2">
            <a
              href="/download/DPDP-NEXUS-CHROME-EXTENSION.zip"
              download="DPDP-NEXUS-CHROME-EXTENSION.zip"
              className="inline-block"
            >
              <Button size="sm" variant="secondary" className="w-full text-xs" iconLeft={<Download className="h-3.5 w-3.5" />}>
                Chrome (.zip)
              </Button>
            </a>
            <a
              href="/download/DPDP-NEXUS-EDGE-EXTENSION.zip"
              download="DPDP-NEXUS-EDGE-EXTENSION.zip"
              className="inline-block"
            >
              <Button size="sm" variant="secondary" className="w-full text-xs" iconLeft={<Download className="h-3.5 w-3.5" />}>
                Edge (.zip)
              </Button>
            </a>
          </div>
        </div>

        {/* Complete Source Bundle Card */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <FileArchive className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Complete Platform ZIP</h2>
                <p className="text-xs text-ink-secondary">Latest Source • GitHub Archive • Zero-Dep Python</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Full project source code with database, backend engine, web app, and 1-click Windows batch scripts (START-ALL.bat).
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />
                <span>All 61 API routes and Next.js 15 pages included</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-purple-500 flex-shrink-0" />
                <span>Pre-loaded SQLite evidence database (nexus_review2.sqlite3)</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <a
              href="https://github.com/hema004-pjt/dpdp-nexus-deployment/archive/refs/heads/main.zip"
              download="DPDP-NEXUS-COMPLETE.zip"
              className="w-full inline-block"
            >
              <Button size="lg" variant="secondary" className="w-full" iconLeft={<Download className="h-4 w-4" />}>
                Download Complete Source ZIP
              </Button>
            </a>
            <a
              href="/download/DIGITAL_TWIN_COMPLETE_CODE.txt"
              download="DIGITAL_TWIN_COMPLETE_CODE.txt"
              className="w-full inline-block"
            >
              <Button size="sm" variant="secondary" className="w-full text-xs" iconLeft={<Download className="h-3.5 w-3.5" />}>
                Digital Twin Code (.txt)
              </Button>
            </a>
          </div>
        </div>

        {/* Progressive Web App (PWA) Card */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-ink">Progressive Web App (PWA)</h2>
                <p className="text-xs text-ink-secondary">Installable • Chrome, Edge & Safari</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Install DPDP Nexus directly onto your desktop or phone home screen without any APK file. Instant launch with offline caching.
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                <span>Click the install icon in your browser URL bar</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
                <span>Runs full-screen with native taskbar integration</span>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <Link href="/nexus/dashboard" className="w-full inline-block">
              <Button size="lg" variant="accent" className="w-full" iconRight={<ArrowRight className="h-4 w-4" />}>
                Launch Web App
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Verification Instructions */}
      <div className="mt-10 rounded-2xl border border-line bg-subtle/50 p-6">
        <h3 className="text-base font-semibold text-ink">Quick Setup & Deployment Guide</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 text-xs text-ink-secondary">
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="font-semibold text-ink">Running the Platform Locally</p>
            <p className="mt-1">Double-click <code className="bg-subtle px-1 py-0.5 rounded font-mono">START-ALL.bat</code> in the extracted folder. It will launch both the Python engine and the Next.js server.</p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="font-semibold text-ink">Installing the Android App</p>
            <p className="mt-1">Download <code className="bg-subtle px-1 py-0.5 rounded font-mono">dpdp-nexus.apk</code>. If prompted about an existing install, uninstall any older test version first, then tap Install.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
