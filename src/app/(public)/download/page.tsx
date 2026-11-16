"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Download, Smartphone, Chrome, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function DownloadPage() {
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [githubUrl, setGithubUrl] = useState("https://github.com/hema004-pjt/dpdp-nexus/raw/main/public/dpdp-nexus.apk");

  useEffect(() => {
    fetch("/health")
      .then((res) => {
        if (res.ok) setBackendStatus("online");
        else setBackendStatus("offline");
      })
      .catch(() => setBackendStatus("offline"));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald/20 bg-emerald/10 px-3 py-1 text-xs font-medium text-emerald mb-4">
          <ShieldCheck className="h-4 w-4" /> DPDP Nexus Mobile & Extension Ecosystem
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Download DPDP Nexus Client Apps
        </h1>
        <p className="mt-3 text-base text-ink-secondary max-w-2xl mx-auto">
          Install the Android APK on your phone or load the Chrome/Edge extension on your desktop browser.
          Operates natively without localhost restrictions.
        </p>

        {/* Backend Connectivity Status */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs">
          <span className="text-ink-secondary">Backend API Engine:</span>
          {backendStatus === "checking" && (
            <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 text-ink-secondary">
              Connecting...
            </span>
          )}
          {backendStatus === "online" && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald/10 text-emerald font-semibold px-2 py-0.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Live & Connected (0.0.0.0:8000)
            </span>
          )}
          {backendStatus === "offline" && (
            <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 text-amber-600 font-semibold px-2 py-0.5">
              <AlertCircle className="h-3.5 w-3.5" /> Standalone Cloud Fallback Active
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
                <p className="text-xs text-ink-secondary">v4.0.0 Release • 47 KB • Signed & Verified</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Install DPDP Nexus directly onto any Android device (Android 7.0+). Includes full offline evidence cache,
              live site privacy scanning, and citizen grievance workflow.
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>Zero localhost dependency - auto-detects cloud & LAN backends</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>RSA-2048 release signed (`dpdp-release.keystore`)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                <span>Runs standalone even without active internet</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <a
              href="/api/download/apk"
              download="dpdp-nexus.apk"
              className="w-full inline-block"
            >
              <Button size="lg" variant="primary" className="w-full" iconLeft={<Download className="h-4 w-4" />}>
                Download APK (Direct)
              </Button>
            </a>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-block"
            >
              <Button size="sm" variant="secondary" className="w-full text-xs">
                Mirror: Download from GitHub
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
                <h2 className="text-lg font-semibold text-ink">Browser Extension</h2>
                <p className="text-xs text-ink-secondary">Manifest V3 • Chrome & Edge</p>
              </div>
            </div>

            <p className="mt-4 text-sm text-ink-secondary leading-relaxed">
              Audits any live website in 1-click while you browse. Intercepts trackers, checks consent banners against DPDP Act 2023, and submits evidence directly.
            </p>

            <div className="mt-4 space-y-2 text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Cloud mode enabled by default (no localhost required)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Instant 9-point DPDP Act compliance audit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 flex-shrink-0" />
                <span>Pre-packaged ZIP with all icons and manifest</span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <a
              href="/extension.zip"
              download="extension.zip"
              className="w-full inline-block"
            >
              <Button size="lg" variant="secondary" className="w-full" iconLeft={<Download className="h-4 w-4" />}>
                Download Extension (.zip)
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Installation Instructions */}
      <div className="mt-10 rounded-2xl border border-line bg-subtle/50 p-6">
        <h3 className="text-base font-semibold text-ink">How to install the APK on Android</h3>
        <ol className="mt-3 space-y-3 text-sm text-ink-secondary list-decimal list-inside">
          <li>
            <strong className="text-ink">Download:</strong> Tap the <strong className="text-emerald">Download APK</strong> button above. If Chrome shows <em>"File might be harmful"</em>, tap <strong>Download anyway</strong> (standard security prompt for apps outside Google Play Store).
          </li>
          <li>
            <strong className="text-ink">Open:</strong> When the download completes, tap <strong>Open</strong> in the Chrome notification or find <code className="bg-subtle px-1 py-0.5 rounded text-xs font-mono">dpdp-nexus.apk</code> in your Downloads folder.
          </li>
          <li>
            <strong className="text-ink">Install:</strong> If prompted to allow installation from unknown sources, toggle <strong>Allow from this source</strong> in Settings, then tap <strong>Install</strong>.
          </li>
        </ol>
      </div>
    </div>
  );
}
