const $ = (id) => document.getElementById(id);
let activeUrl = "";

const CLOUD_BACKEND   = "https://dpdp-nexus.onrender.com";
const CLOUD_DASHBOARD = "https://dpdp-nexus.onrender.com";
const LOCAL_BACKEND   = "http://localhost:8000";
const LOCAL_DASHBOARD = "http://localhost:3000";

let backend   = LOCAL_BACKEND;
let dashboard = LOCAL_DASHBOARD;
let currentAssessmentId = "";

// ── Connection Status ────────────────────────────────────────────────────────
function setConnectionBadge(online, text) {
  const dot = $("engineDot");
  const label = $("engineText");
  if (!dot || !label) return;
  dot.className = `status-dot ${online ? "status-dot--online" : "status-dot--offline"}`;
  label.textContent = text;
}

async function checkEngineConnection() {
  setConnectionBadge(false, "Probing compliance engine…");
  try {
    const res = await fetch(`${backend.replace(/\/+$/, "")}/health`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      setConnectionBadge(true, `Connected: ${backend.includes("localhost") || backend.includes("127.0.0.1") ? "Local Engine (Port 8000)" : "Cloud Engine"}`);
      return true;
    }
  } catch {}

  // If local failed, attempt cloud fallback automatically
  if (backend.includes("localhost") || backend.includes("127.0.0.1")) {
    try {
      const cloudRes = await fetch(`${CLOUD_BACKEND}/health`, { signal: AbortSignal.timeout(2500) });
      if (cloudRes.ok) {
        backend = CLOUD_BACKEND;
        dashboard = CLOUD_DASHBOARD;
        if ($("backend")) $("backend").value = backend;
        if ($("dashboard")) $("dashboard").value = dashboard;
        updatePresetButtons();
        setConnectionBadge(true, "Connected: Cloud Engine (Render)");
        return true;
      }
    } catch {}
  }

  setConnectionBadge(false, "Engine Offline — Run START-DPDP-NEXUS.bat");
  return false;
}

// ── Settings ─────────────────────────────────────────────────────────────
async function loadSettings() {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    const s = await chrome.storage.local.get(["backend", "dashboard"]);
    if (s.backend)   backend   = s.backend;
    if (s.dashboard) dashboard = s.dashboard;
  }
  $("backend").value   = backend;
  $("dashboard").value = dashboard;
  updatePresetButtons();
  await checkEngineConnection();
}

function updatePresetButtons() {
  const isLocal = backend.includes("localhost") || backend.includes("127.0.0.1");
  $("setLocalBtn")?.classList.toggle("active", isLocal);
  $("setCloudBtn")?.classList.toggle("active", !isLocal);
}

async function saveCurrentSettings() {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await chrome.storage.local.set({ backend, dashboard });
  }
  $("save").textContent = "✓ Saved";
  setTimeout(() => { $("save").textContent = "Save Configuration"; }, 1200);
}

$("setCloudBtn").onclick = () => {
  backend = CLOUD_BACKEND; dashboard = CLOUD_DASHBOARD;
  $("backend").value = backend; $("dashboard").value = dashboard;
  updatePresetButtons(); saveCurrentSettings();
};
$("setLocalBtn").onclick = () => {
  backend = LOCAL_BACKEND; dashboard = LOCAL_DASHBOARD;
  $("backend").value = backend; $("dashboard").value = dashboard;
  updatePresetButtons(); saveCurrentSettings();
};
$("save").onclick = async () => {
  backend   = $("backend").value.trim().replace(/\/+$/, "") || LOCAL_BACKEND;
  dashboard = $("dashboard").value.trim() || LOCAL_DASHBOARD;
  updatePresetButtons();
  await saveCurrentSettings();
};

// ── Current Tab & DOM Insights ────────────────────────────────────────────
async function currentTab() {
  if (typeof chrome !== "undefined" && chrome.tabs?.query) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      activeUrl = tabs[0]?.url || "";
    } catch { activeUrl = window.location.href; }
  } else {
    activeUrl = "https://example.com";
  }

  $("url").textContent = activeUrl || "No page URL available";

  // Open dashboard button — links to assessment detail if one exists
  $("open").onclick = () => {
    const target = currentAssessmentId
      ? `${dashboard.replace(/\/dashboard$/, "")}/assessments/${encodeURIComponent(currentAssessmentId)}`
      : dashboard;
    openTab(target);
  };

  if (/^https?:\/\//i.test(activeUrl)) {
    // Request DOM privacy meta from content script
    requestPagePrivacyMeta();
    // Check if we already have a backend assessment for this URL
    checkExistingAssessment(activeUrl);
  }
}

function openTab(url) {
  if (typeof chrome !== "undefined" && chrome.tabs?.create) {
    chrome.tabs.create({ url });
  } else {
    window.open(url, "_blank");
  }
}

// ── DOM Privacy Meta (from content script) ───────────────────────────────
function requestPagePrivacyMeta() {
  if (typeof chrome === "undefined" || !chrome.tabs?.query) return;
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]?.id) return;
    chrome.tabs.sendMessage(tabs[0].id, { action: "DPDP_GET_PAGE_PRIVACY_META" }, (response) => {
      if (chrome.runtime.lastError || !response?.success) return;
      showDOMInsights(response.data);
    });
  });
}

function showDOMInsights(meta) {
  if (!meta) return;

  $("privacyStatus").classList.remove("hidden");
  $("pageInsights").classList.remove("hidden");

  const dot = $("privacyDot");
  if (meta.privacyPolicyLink) {
    dot.style.background = "#17795a";
    dot.title = "Privacy policy link found";
  } else {
    dot.style.background = "#a32a1e";
    dot.title = "No privacy policy link detected";
  }

  // Privacy policy link
  if (meta.privacyPolicyLink) {
    $("privacyPolicyRow").classList.remove("hidden");
    const ppLink = $("privacyPolicyLink");
    ppLink.href = meta.privacyPolicyLink.startsWith("http")
      ? meta.privacyPolicyLink
      : `${new URL(activeUrl).origin}${meta.privacyPolicyLink}`;
    ppLink.onclick = (e) => {
      e.preventDefault();
      openTab(ppLink.href);
    };
  }

  // Cookie banner
  if (meta.hasCookieBanner !== undefined) {
    $("cookieBannerRow").classList.remove("hidden");
    $("cookieBannerText").textContent = meta.hasCookieBanner
      ? "Cookie consent banner detected on page"
      : "No cookie consent banner detected";
    $("cookieBannerRow").querySelector(".insight-icon").textContent = meta.hasCookieBanner ? "✅" : "⚠️";
  }

  // Trackers
  if (meta.detectedTrackers && meta.detectedTrackers.length > 0) {
    $("trackersRow").classList.remove("hidden");
    $("trackersText").textContent = `${meta.detectedTrackers.length} tracking script(s): ${meta.detectedTrackers.slice(0, 3).join(", ")}`;
    $("trackersRow").querySelector(".insight-icon").textContent = meta.detectedTrackers.length > 2 ? "⚠️" : "🔍";
  }

  // Forms
  if (meta.personalDataFormsCount > 0) {
    $("formsRow").classList.remove("hidden");
    $("formsText").textContent = `${meta.personalDataFormsCount} form(s) collecting personal data detected`;
  }
}

// ── Check Existing Backend Assessment ────────────────────────────────────
async function checkExistingAssessment(url) {
  if (!/^https?:\/\//i.test(url)) return;
  try {
    const cleanBackend = backend.replace(/\/+$/, "");
    const res = await fetch(`${cleanBackend}/api/v1/extension?url=${encodeURIComponent(url)}`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.found) {
      currentAssessmentId = data.assessmentId || "";
      renderScore({
        assessmentId: data.assessmentId,
        score: data.score,
        band: data.band,
        target: { pagesScanned: data.pagesScanned || 1 },
        created_at: data.created_at,
        findings: data.keyFindings || [],
        requirements: data.requirements || [],
      });
    }
  } catch { /* silent — backend not running */ }
}

// ── Score & Matrix Renderer ───────────────────────────────────────────────
function labelForCategory(c) {
  const map = {
    consent: "Consent", transparency: "Notice", rights: "Rights",
    retention: "Retention", children: "Children", third_parties: "Sharing",
    security: "Security", grievance: "Grievance",
  };
  return map[c] || c.replace("_", " ");
}

function renderScore(a) {
  currentAssessmentId = a.assessmentId || a.assessment_id || "";
  $("status").classList.remove("hidden");

  const scoreVal = Math.max(0, Math.min(100, a.score ?? 0));
  $("score").textContent = scoreVal;

  // Animate SVG dial
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scoreVal / 100) * circumference;
  const dial = $("dialFill");
  if (dial) {
    dial.style.strokeDasharray = `${circumference}`;
    dial.style.strokeDashoffset = `${offset}`;
    dial.style.stroke = scoreVal >= 80 ? "#17795a" : scoreVal >= 60 ? "#b0841a" : scoreVal >= 40 ? "#c2521f" : "#a32a1e";
  }

  const band = (a.band || (scoreVal >= 80 ? "low" : scoreVal >= 60 ? "moderate" : "high")).toUpperCase();
  $("risk").textContent = `${band} RISK`;
  $("risk").className = `risk-pill risk-pill--${band.toLowerCase()}`;
  $("pages").textContent = `${a.target?.pagesScanned || 1} page(s) scanned`;

  if (a.created_at) {
    $("assessmentDate").textContent = `Assessed: ${new Date(a.created_at).toLocaleDateString()}`;
  }

  // Show view report button
  if (currentAssessmentId) {
    $("viewReport").classList.remove("hidden");
    $("viewReport").onclick = () => {
      const cleanBackend = backend.replace(/\/+$/, "");
      openTab(`${cleanBackend}/api/v1/reports/export/${encodeURIComponent(currentAssessmentId)}?format=html`);
    };
  }

  // Top findings
  const findings = a.findings || [];
  if (findings.length) {
    $("findingsSection").classList.remove("hidden");
    $("findingsList").innerHTML = findings.slice(0, 3).map(f => {
      const sev = (f.severity || "medium").toLowerCase();
      const icon = sev === "critical" || sev === "high" ? "🔴" : sev === "medium" ? "🟡" : "🟢";
      return `<div class="finding-item">
        <span>${icon}</span>
        <span class="finding-title">${f.title || f.issue || "Compliance observation"}</span>
      </div>`;
    }).join("");
  }

  // DPDP statutory categories
  const wanted = ["transparency", "consent", "rights", "retention", "children", "third_parties", "security", "grievance"];
  const groups = {};
  for (const r of a.requirements || []) {
    if (!groups[r.category]) groups[r.category] = r.result;
  }

  $("checks").innerHTML = wanted.map(c => {
    const r = groups[c] || "review";
    const cls = r === "pass" ? "pass" : r === "fail" ? "fail" : r === "insufficient_evidence" ? "insufficient" : "review";
    const text = r === "pass" ? "✓" : r === "fail" ? "✗" : r === "insufficient_evidence" ? "?" : "~";
    return `<div class="check-item">
      <span>${labelForCategory(c)}</span>
      <b class="${cls}">${text}</b>
    </div>`;
  }).join("");
}

// ── Scan Execution ────────────────────────────────────────────────────────
async function executeScan(targetEndpoint) {
  const res = await fetch(`${targetEndpoint.replace(/\/+$/, "")}/api/v1/review-2/assessments/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: activeUrl, assessment_id: `ext_${Date.now()}` }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Scan failed (HTTP ${res.status})`);
  }
  return await res.json();
}

const SCAN_STEPS = [
  [15, "Connecting to website…"],
  [30, "Discovering relevant pages…"],
  [50, "Finding privacy policies…"],
  [65, "Extracting evidence…"],
  [80, "Analysing privacy disclosures…"],
  [92, "Evaluating DPDP requirements…"],
];

async function scan() {
  $("error").classList.add("hidden");
  if (!/^https?:\/\//i.test(activeUrl)) {
    $("error").textContent = "The current tab is not a public HTTP/HTTPS page.";
    $("error").classList.remove("hidden");
    return;
  }

  $("scan").disabled = true;
  $("progress").classList.remove("hidden");
  $("progressBar").style.width = "8%";
  $("progressText").textContent = "Starting DPDP assessment…";

  let stepIdx = 0;
  const timer = setInterval(() => {
    if (stepIdx < SCAN_STEPS.length) {
      const [pct, txt] = SCAN_STEPS[stepIdx++];
      $("progressBar").style.width = `${pct}%`;
      $("progressText").textContent = txt;
    }
  }, 500);

  try {
    let data;
    try {
      data = await executeScan(backend);
    } catch (primaryErr) {
      // Auto-fallback
      if (backend.includes("localhost") || backend.includes("127.0.0.1")) {
        $("progressText").textContent = "Trying cloud engine…";
        data = await executeScan(CLOUD_BACKEND);
        backend = CLOUD_BACKEND;
        $("backend").value = backend;
        updatePresetButtons();
      } else {
        try {
          data = await executeScan(LOCAL_BACKEND);
          backend = LOCAL_BACKEND;
          $("backend").value = backend;
          updatePresetButtons();
        } catch { throw primaryErr; }
      }
    }

    clearInterval(timer);
    $("progressBar").style.width = "100%";
    $("progressText").textContent = "Assessment complete!";

    // Persist to history
    if (data.assessmentId && typeof chrome !== "undefined" && chrome.storage?.local) {
      const { scanHistory = [] } = await chrome.storage.local.get(["scanHistory"]);
      const entry = { url: activeUrl, assessmentId: data.assessmentId, score: data.score, band: data.band };
      const updated = [entry, ...scanHistory.filter(h => h.assessmentId !== data.assessmentId)].slice(0, 20);
      await chrome.storage.local.set({ scanHistory: updated });
    }

    renderScore(data);
  } catch (e) {
    clearInterval(timer);
    $("error").innerHTML = `
      <div style="font-weight:700;margin-bottom:4px;">Cannot connect to DPDP Engine</div>
      <div style="font-size:11px;opacity:0.9;line-height:1.4;">${e.message || "Failed to reach backend."}</div>
      <div style="margin-top:6px;font-size:11px;line-height:1.4;background:rgba(0,0,0,0.06);padding:6px;border-radius:6px;">
        <strong>To resolve:</strong><br>
        1. Ensure your local backend is running by executing <code>START-DPDP-NEXUS.bat</code>.<br>
        2. Or switch to Cloud Mode in Engine Settings below.
      </div>
      <div style="margin-top:5px;font-size:10px;opacity:0.75;">Current Backend: <code>${backend}</code></div>
    `;
    $("error").classList.remove("hidden");
    setConnectionBadge(false, "Engine Unavailable");
  } finally {
    $("scan").disabled = false;
    setTimeout(() => { $("progress").classList.add("hidden"); }, 1500);
  }
}

$("scan").onclick = scan;

loadSettings();
currentTab();
