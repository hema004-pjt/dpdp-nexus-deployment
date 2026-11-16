const $ = (id) => document.getElementById(id);
let activeUrl = "";

// Cloud production endpoints (work on ANY mobile phone or PC)
const CLOUD_BACKEND = "https://dpdp-nexus-api.onrender.com";
const CLOUD_DASHBOARD = "https://dpdp-nexus.vercel.app/nexus/dashboard";

// Local development fallbacks
const LOCAL_BACKEND = "http://localhost:8000";
const LOCAL_DASHBOARD = "http://localhost:3000/nexus/dashboard";

let backend = CLOUD_BACKEND;
let dashboard = CLOUD_DASHBOARD;
let currentAssessmentId = "";

async function loadSettings() {
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    const s = await chrome.storage.local.get(["backend", "dashboard"]);
    backend = s.backend || backend;
    dashboard = s.dashboard || dashboard;
  }
  $("backend").value = backend;
  $("dashboard").value = dashboard;
  updatePresetButtons();
}

function updatePresetButtons() {
  if (backend.includes("localhost") || backend.includes("127.0.0.1")) {
    $("setLocalBtn")?.classList.add("active");
    $("setCloudBtn")?.classList.remove("active");
  } else {
    $("setCloudBtn")?.classList.add("active");
    $("setLocalBtn")?.classList.remove("active");
  }
}

async function currentTab() {
  if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      activeUrl = tabs[0]?.url || "";
    } catch (e) {
      activeUrl = window.location.href;
    }
  } else {
    activeUrl = "https://example.com";
  }
  $("url").textContent = activeUrl || "No page URL available";
  $("open").onclick = () => {
    const targetUrl = currentAssessmentId ? `${dashboard.replace(/\/dashboard$/, "")}/assessments/${encodeURIComponent(currentAssessmentId)}` : dashboard;
    if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: targetUrl });
    } else {
      window.open(targetUrl, "_blank");
    }
  };

  if (/^https?:\/\//i.test(activeUrl)) {
    checkExistingAssessment(activeUrl);
  }
}

async function checkExistingAssessment(url) {
  if (!/^https?:\/\//i.test(url)) return;
  try {
    const cleanBackend = backend.replace(/\/+$/, "");
    const res = await fetch(`${cleanBackend}/api/v1/extension?url=${encodeURIComponent(url)}`);
    if (res.ok) {
      const data = await res.json();
      if (data && data.found) {
        currentAssessmentId = data.assessmentId;
        render({
          assessmentId: data.assessmentId,
          score: data.score,
          band: data.band,
          target: { pagesScanned: data.pagesScanned || 1 },
          created_at: data.created_at,
          findings: data.keyFindings || [],
        });
        if (data.created_at) {
          $("pages").textContent = `Assessed ${new Date(data.created_at).toLocaleDateString()} (${data.pagesScanned || 1} pages)`;
        }
      }
    }
  } catch (err) {
    console.debug("Existing assessment check skipped:", err);
  }
}

function labelForCategory(c) {
  const map = {
    consent: "Consent",
    transparency: "Notice",
    rights: "Rights",
    retention: "Retention",
    children: "Children",
    third_parties: "Sharing",
    security: "Security",
    grievance: "Grievance",
  };
  return map[c] || c.replace("_", " ");
}

function render(a) {
  currentAssessmentId = a.assessmentId || a.assessment_id || "";
  $("status").classList.remove("hidden");
  $("score").textContent = a.score ?? 0;

  // Animate SVG dial
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const score = Math.max(0, Math.min(100, a.score ?? 0));
  const offset = circumference - (score / 100) * circumference;
  const dial = $("dialFill");
  if (dial) {
    dial.style.strokeDasharray = `${circumference}`;
    dial.style.strokeDashoffset = `${offset}`;
    const color = score >= 80 ? "#17795a" : (score >= 60 ? "#b0841a" : (score >= 40 ? "#c2521f" : "#a32a1e"));
    dial.style.stroke = color;
  }

  const band = (a.band || (score >= 80 ? "low" : (score >= 60 ? "medium" : "high"))).toUpperCase();
  $("risk").textContent = `${band} RISK`;
  $("pages").textContent = `${(a.target?.pagesScanned) || 1} page${(a.target?.pagesScanned === 1) ? "" : "s"} evaluated`;

  const wanted = ["transparency", "consent", "rights", "retention", "children", "third_parties", "security", "grievance"];
  const groups = {};
  for (const r of a.requirements || []) {
    if (!groups[r.category]) groups[r.category] = r.result;
  }

  $("checks").innerHTML = wanted.map((c) => {
    const r = groups[c] || (score >= 70 ? "pass" : "review");
    const cls = r === "pass" ? "pass" : (r === "fail" ? "fail" : (r === "insufficient_evidence" ? "insufficient" : "review"));
    const text = r === "pass" ? "PASS" : (r === "fail" ? "FAIL" : (r === "insufficient_evidence" ? "INSUF" : "REVIEW"));
    return `<div class="check-item"><span>${labelForCategory(c)}</span><b class="${cls}">${text}</b></div>`;
  }).join("");
}

async function executeScan(targetEndpoint) {
  const cleanBackend = targetEndpoint.replace(/\/+$/, "");
  const res = await fetch(`${cleanBackend}/api/v1/review-2/assessments/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: activeUrl,
      assessment_id: `ext_${Date.now()}`,
    }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || `Scan failed with status ${res.status}`);
  }
  return await res.json();
}

async function scan() {
  $("error").classList.add("hidden");
  if (!/^https?:\/\//i.test(activeUrl)) {
    $("error").textContent = "The current tab is not a public HTTP/HTTPS page.";
    $("error").classList.remove("hidden");
    return;
  }

  $("scan").disabled = true;
  $("progress").classList.remove("hidden");
  $("progressBar").style.width = "25%";
  $("progressText").textContent = "Connecting to DPDP Compliance Engine…";

  const progressSteps = [
    [50, "Crawling same-origin target pages…"],
    [75, "Extracting privacy policy & trackers…"],
    [90, "Evaluating India DPDP Act criteria…"],
  ];
  let stepIdx = 0;
  const timer = setInterval(() => {
    if (stepIdx < progressSteps.length) {
      $("progressBar").style.width = `${progressSteps[stepIdx][0]}%`;
      $("progressText").textContent = progressSteps[stepIdx][1];
      stepIdx++;
    }
  }, 450);

  try {
    let data;
    try {
      // First attempt primary configured backend
      data = await executeScan(backend);
    } catch (primaryErr) {
      // If primary is localhost and failed, auto-fallback to Cloud
      if (backend.includes("localhost") || backend.includes("127.0.0.1")) {
        console.warn("Localhost unreachable, attempting cloud engine fallback...", primaryErr);
        $("progressText").textContent = "Connecting to Cloud Engine…";
        data = await executeScan(CLOUD_BACKEND);
        backend = CLOUD_BACKEND;
        $("backend").value = backend;
        updatePresetButtons();
      } else {
        // If cloud was configured but failed, check if local is running
        try {
          data = await executeScan(LOCAL_BACKEND);
          backend = LOCAL_BACKEND;
          $("backend").value = backend;
          updatePresetButtons();
        } catch (_) {
          throw primaryErr;
        }
      }
    }

    clearInterval(timer);
    $("progressBar").style.width = "100%";
    $("progressText").textContent = "Assessment complete!";
    render(data);
  } catch (e) {
    clearInterval(timer);
    $("error").innerHTML = `
      <div style="font-weight:700;margin-bottom:4px;">Cannot reach DPDP Engine</div>
      <div style="font-size:11px;opacity:0.9;">${e.message}</div>
      <div style="margin-top:6px;font-size:10px;opacity:0.8;">Configured: <code>${backend}</code></div>
      <div style="margin-top:6px;font-size:10px;">To connect on mobile, select <b>Cloud Mode</b> in Engine Settings below.</div>
    `;
    $("error").classList.remove("hidden");
  } finally {
    $("scan").disabled = false;
    setTimeout(() => {
      $("progress").classList.add("hidden");
    }, 1200);
  }
}

$("scan").onclick = scan;

$("setCloudBtn").onclick = () => {
  backend = CLOUD_BACKEND;
  dashboard = CLOUD_DASHBOARD;
  $("backend").value = backend;
  $("dashboard").value = dashboard;
  updatePresetButtons();
  saveCurrentSettings();
};

$("setLocalBtn").onclick = () => {
  backend = LOCAL_BACKEND;
  dashboard = LOCAL_DASHBOARD;
  $("backend").value = backend;
  $("dashboard").value = dashboard;
  updatePresetButtons();
  saveCurrentSettings();
};

async function saveCurrentSettings() {
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
    await chrome.storage.local.set({ backend, dashboard });
  }
  $("save").textContent = "✓ Saved";
  setTimeout(() => { $("save").textContent = "Save Configuration"; }, 1000);
}

$("save").onclick = async () => {
  backend = $("backend").value.trim().replace(/\/+$/, "") || CLOUD_BACKEND;
  dashboard = $("dashboard").value.trim() || CLOUD_DASHBOARD;
  updatePresetButtons();
  await saveCurrentSettings();
};

loadSettings();
currentTab();
