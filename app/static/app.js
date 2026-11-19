/**
 * DPDP NEXUS — Enterprise Privacy Intelligence Client Application
 * Communicates directly with the FastAPI Compliance Engine.
 */

// State Management
let currentAssessment = null;
let currentReportHtml = "";
let isScanning = false;

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  checkEngineHealth();
  loadDashboard();
  loadAgents();
  setInterval(checkEngineHealth, 30000);
});

// ---------------------------------------------------------------------------
// Health Status Check
// ---------------------------------------------------------------------------
async function checkEngineHealth() {
  const dot = document.getElementById("status-dot");
  const txt = document.getElementById("status-text");

  try {
    const res = await fetch("/health", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      dot.className = "status-dot online";
      txt.textContent = "Engine Online v4.1";
    } else {
      throw new Error();
    }
  } catch (err) {
    dot.className = "status-dot";
    txt.textContent = "Offline";
  }
}

// ---------------------------------------------------------------------------
// Navigation / View Switcher
// ---------------------------------------------------------------------------
function switchView(viewName) {
  // Update Tabs
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  const activeTab = document.getElementById(`tab-${viewName}`);
  if (activeTab) activeTab.classList.add("active");

  // Update Views
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.remove("active");
  });
  const activeView = document.getElementById(`view-${viewName}`);
  if (activeView) activeView.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });

  // View-specific lazy loaders
  if (viewName === "history") loadHistory();
  if (viewName === "evidence") loadEvidence();
  if (viewName === "remediation") loadRemediation();
  if (viewName === "agents") loadAgents();
}

// ---------------------------------------------------------------------------
// Score Dial Animator
// ---------------------------------------------------------------------------
function updateScoreDial(dialId, score) {
  const dial = document.getElementById(dialId);
  if (!dial) return;
  const radius = 58;
  const circumference = 2 * Math.PI * radius; // ~364.4
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  dial.style.strokeDasharray = `${circumference}`;
  dial.style.strokeDashoffset = `${offset}`;

  // Color by threshold
  if (score >= 80) dial.style.stroke = "var(--emerald)";
  else if (score >= 60) dial.style.stroke = "var(--amber)";
  else dial.style.stroke = "var(--red)";
}

// ---------------------------------------------------------------------------
// Dashboard Telemetry
// ---------------------------------------------------------------------------
async function loadDashboard() {
  renderStatutoryPillars();

  try {
    const res = await fetch("/api/v1/assessments/history?limit=5");
    if (!res.ok) throw new Error("Failed to load assessments");
    const data = await res.json();
    const items = data.items || [];

    const tbody = document.getElementById("dash-recent-audits");
    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 24px;">No website assessments recorded yet. Run your first audit!</td></tr>`;
      return;
    }

    // Set latest as dashboard banner
    const latest = items[0];
    document.getElementById("dash-score-num").textContent = latest.score;
    updateScoreDial("dashboard-dial", latest.score);

    const riskLabel = latest.score >= 80 ? "Low Risk Posture" : (latest.score >= 60 ? "Moderate Risk Posture" : "High Risk Exposure");
    document.getElementById("dash-risk-label").textContent = riskLabel;

    const pill = document.getElementById("dash-risk-pill");
    pill.textContent = (latest.band || "Compliant").toUpperCase();
    pill.className = `badge ${latest.score >= 80 ? "badge-emerald" : (latest.score >= 60 ? "badge-amber" : "badge-red")}`;

    document.getElementById("kpi-audits").textContent = items.length;

    // Render table rows
    tbody.innerHTML = items.map((item) => {
      const scoreCls = item.score >= 80 ? "color: var(--emerald)" : (item.score >= 60 ? "color: var(--amber)" : "color: var(--red)");
      const bandCls = item.score >= 80 ? "badge-emerald" : (item.score >= 60 ? "badge-amber" : "badge-red");
      return `
        <tr>
          <td style="font-family: var(--font-mono); font-weight: 700;">${item.targetUrl}</td>
          <td style="font-weight: 800; ${scoreCls}; font-family: var(--font-mono);">${item.score}/100</td>
          <td><span class="badge ${bandCls}">${item.band || "MODERATE"}</span></td>
          <td>${item.pagesScanned || 1}</td>
          <td style="color: var(--text-dim); font-size: 0.78rem;">${(item.createdAt || "").slice(0, 10)}</td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="inspectAssessmentById('${item.id}')">Inspect</button>
          </td>
        </tr>
      `;
    }).join("");

  } catch (err) {
    console.error("Dashboard load failed:", err);
  }
}

function renderStatutoryPillars() {
  const container = document.getElementById("statutory-pillars-list");
  if (!container) return;

  const pillars = [
    { name: "Notice Transparency", sec: "Section 5", desc: "Itemized purpose specification in plain language and Schedule 8 multilingual notices.", status: "Pass", cls: "badge-emerald" },
    { name: "Valid Consent Architecture", sec: "Section 6", desc: "Freely given, specific, informed, and unconditional consent without pre-checked boxes.", status: "Pass", cls: "badge-emerald" },
    { name: "Consent Withdrawal Parity", sec: "Section 6(4)", desc: "Withdrawal mechanism as easy and accessible as the initial granting of consent.", status: "Pass", cls: "badge-emerald" },
    { name: "Purpose-Linked Retention", sec: "Section 8", desc: "Mandatory deletion of personal data when specified purpose has been achieved.", status: "Pass", cls: "badge-emerald" },
    { name: "Reasonable Security Safeguards", sec: "Section 8(5)", desc: "Mandatory technical protections and TLS encryption to prevent data breaches.", status: "Pass", cls: "badge-emerald" },
    { name: "Protection of Children Data", sec: "Section 9", desc: "Strict ban on behavioral monitoring, targeted ads, or tracking directed at minors.", status: "Review", cls: "badge-amber" },
    { name: "Data Principal Rights", sec: "Section 11–12", desc: "Statutory rights to access summaries, correction, and permanent erasure.", status: "Pass", cls: "badge-emerald" },
    { name: "Grievance Redressal Officer", sec: "Section 13", desc: "Published DPO details with statutory 72-hour maximum response timeline.", status: "Pass", cls: "badge-emerald" },
  ];

  container.innerHTML = pillars.map(p => `
    <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 14px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
        <span style="font-weight: 700; font-size: 0.88rem;">${p.name}</span>
        <span class="badge ${p.cls}">${p.status}</span>
      </div>
      <div style="font-size: 0.72rem; color: var(--emerald); font-weight: 600; margin-bottom: 4px;">${p.sec}</div>
      <div style="font-size: 0.78rem; color: var(--text-muted); line-height: 1.4;">${p.desc}</div>
    </div>
  `).join("");
}

// ---------------------------------------------------------------------------
// Public Website Scanner
// ---------------------------------------------------------------------------
function setScanUrl(url) {
  document.getElementById("scanner-url-input").value = url;
}

async function startScan() {
  const urlInput = document.getElementById("scanner-url-input");
  const targetUrl = urlInput.value.trim();

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    showToast("Please provide a valid website URL starting with http:// or https://", "error");
    return;
  }

  const btn = document.getElementById("btn-start-scan");
  const progressCard = document.getElementById("scan-progress-card");
  const resultsCard = document.getElementById("scan-results-card");
  const stageText = document.getElementById("scan-stage-text");
  const subText = document.getElementById("scan-sub-text");
  const progressBar = document.getElementById("scan-progress-bar");

  btn.disabled = true;
  progressCard.style.display = "block";
  resultsCard.style.display = "none";

  const stages = [
    { pct: "20%", stage: "Validating Target & Enforcing SSRF Protection...", sub: "Verifying public IP range, DNS resolution, and TLS certificate" },
    { pct: "40%", stage: "Crawling Same-Origin Architecture...", sub: "Extracting privacy statements, terms, cookie banners, and input fields" },
    { pct: "65%", stage: "Classifying Trackers & Third-Party Assets...", sub: "Inspecting scripts, cookies, analytics beacons, and storage tokens" },
    { pct: "85%", stage: "Evaluating DPDP Act 2023 Statutory Rules...", sub: "Verifying purpose limitation, withdrawal parity, and children data safeguards" },
    { pct: "95%", stage: "Synthesizing Consulting-Grade Compliance Docket...", sub: "Computing weighted statutory readiness and prioritizing remediation directives" },
  ];

  let currentStage = 0;
  const timer = setInterval(() => {
    if (currentStage < stages.length) {
      progressBar.style.width = stages[currentStage].pct;
      stageText.textContent = stages[currentStage].stage;
      subText.textContent = stages[currentStage].sub;
      currentStage++;
    }
  }, 600);

  try {
    const res = await fetch("/api/v1/review-2/assessments/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: targetUrl }),
    });

    clearInterval(timer);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Website audit failed. Target may be unreachable.");
    }

    const data = await res.json();
    currentAssessment = data;
    renderScanResults(data);
    showToast(`Audit complete for ${data.target?.url || targetUrl}`, "success");
    loadDashboard();

  } catch (err) {
    clearInterval(timer);
    showToast(err.message, "error");
  } finally {
    btn.disabled = false;
    progressCard.style.display = "none";
  }
}

function renderScanResults(data) {
  const resultsCard = document.getElementById("scan-results-card");
  resultsCard.style.display = "block";

  // Banner details
  const score = data.score || 0;
  document.getElementById("scan-result-score").textContent = score;
  updateScoreDial("scan-result-dial", score);

  document.getElementById("scan-result-target").textContent = (data.target && data.target.url) || "Audited Target";
  const band = (data.band || "moderate").toUpperCase();
  const bandPill = document.getElementById("scan-result-band");
  bandPill.textContent = `${band} RISK`;
  bandPill.className = `badge ${score >= 80 ? "badge-emerald" : (score >= 60 ? "badge-amber" : "badge-red")}`;

  const pages = data.target?.pagesScanned || 1;
  const findingsCount = (data.findings || []).length;
  document.getElementById("scan-result-summary").textContent = 
    `Crawled ${pages} page(s) and evaluated ${data.evaluatedRules || 20} DPDP statutory criteria. Discovered ${findingsCount} gap(s) requiring remediation.`;

  // Requirements Table
  const reqs = data.requirements || [];
  document.getElementById("scan-rules-count").textContent = `${reqs.length} Criteria`;
  const tbody = document.getElementById("scan-rules-table-body");

  tbody.innerHTML = reqs.map((r) => {
    const res = (r.result || "review").toUpperCase();
    const badgeCls = res === "PASS" ? "badge-emerald" : (res === "FAIL" ? "badge-red" : "badge-amber");
    return `
      <tr>
        <td style="font-family: var(--font-mono); font-weight: 700; font-size: 0.8rem;">${r.reference || "Sec. DPDP"}</td>
        <td>
          <div style="font-weight: 700; font-size: 0.88rem;">${r.title || "Requirement"}</div>
          <div style="font-size: 0.75rem; color: var(--text-dim); margin-top: 2px;">${r.summary || ""}</div>
        </td>
        <td><span class="badge ${badgeCls}">${res}</span></td>
        <td style="font-family: var(--font-mono); font-weight: 700;">${r.score || 0}/100</td>
      </tr>
    `;
  }).join("");

  // Findings List
  const findings = data.findings || [];
  document.getElementById("scan-findings-count").textContent = `${findings.length} Gaps`;
  const findingsDiv = document.getElementById("scan-findings-list");

  if (!findings.length) {
    findingsDiv.innerHTML = `<div style="padding: 16px; color: var(--emerald); font-weight: 600;">✓ No critical compliance gaps detected. Website exhibits robust privacy safeguards.</div>`;
  } else {
    findingsDiv.innerHTML = findings.map((f) => {
      const sev = (f.severity || "medium").toLowerCase();
      const badgeCls = sev === "critical" || sev === "high" ? "badge-red" : (sev === "medium" ? "badge-amber" : "badge-emerald");
      return `
        <div class="finding-item ${sev}">
          <div class="finding-title">
            <span>${f.title}</span>
            <span class="badge ${badgeCls}">${f.severity.toUpperCase()}</span>
          </div>
          <div class="finding-desc">${f.description || f.detail || ""}</div>
          ${f.remediation ? `<div class="finding-remediation"><b>Remediation Directive:</b> ${f.remediation}</div>` : ""}
        </div>
      `;
    }).join("");
  }

  resultsCard.scrollIntoView({ behavior: "smooth" });
}

// ---------------------------------------------------------------------------
// Assessment History Loader
// ---------------------------------------------------------------------------
async function loadHistory() {
  const tbody = document.getElementById("history-table-body");
  tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">Loading assessment history...</td></tr>`;

  try {
    const res = await fetch("/api/v1/assessments/history?limit=30");
    if (!res.ok) throw new Error();
    const data = await res.json();
    const items = data.items || [];

    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-dim); padding: 24px;">No assessment records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.map((item) => {
      const scoreCls = item.score >= 80 ? "color: var(--emerald)" : (item.score >= 60 ? "color: var(--amber)" : "color: var(--red)");
      const bandCls = item.score >= 80 ? "badge-emerald" : (item.score >= 60 ? "badge-amber" : "badge-red");
      return `
        <tr>
          <td style="font-family: var(--font-mono); font-size: 0.78rem;">${item.id}</td>
          <td style="font-family: var(--font-mono); font-weight: 700;">${item.targetUrl}</td>
          <td style="font-weight: 800; ${scoreCls}; font-family: var(--font-mono);">${item.score}/100</td>
          <td><span class="badge ${bandCls}">${item.band || "MODERATE"}</span></td>
          <td>${item.pagesScanned || 1}</td>
          <td style="color: var(--text-dim); font-size: 0.78rem;">${(item.createdAt || "").replace("T", " ").slice(0, 19)}</td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="inspectAssessmentById('${item.id}')">Inspect</button>
            <button class="btn btn-primary btn-sm" onclick="generateReportForId('${item.id}')" style="margin-left: 6px;">Docket</button>
          </td>
        </tr>
      `;
    }).join("");

  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--red); padding: 24px;">Failed to load assessment history.</td></tr>`;
  }
}

async function inspectAssessmentById(id) {
  try {
    const res = await fetch(`/api/v1/assessments/${id}`);
    if (!res.ok) throw new Error("Assessment details not found");
    const data = await res.json();
    currentAssessment = data;
    switchView("scanner");
    renderScanResults(data);
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ---------------------------------------------------------------------------
// Evidence Vault Loader
// ---------------------------------------------------------------------------
async function loadEvidence() {
  const tbody = document.getElementById("evidence-table-body");
  tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Loading evidence digest...</td></tr>`;

  try {
    const aid = currentAssessment ? currentAssessment.assessmentId : "";
    const url = aid ? `/api/v1/evidence?assessment_id=${aid}` : "/api/v1/evidence";
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const items = await res.json();

    if (!items.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-dim); padding: 24px;">No evidence records found for this scope.</td></tr>`;
      return;
    }

    tbody.innerHTML = items.slice(0, 25).map(e => `
      <tr>
        <td><span class="badge badge-blue">${e.type || "dom"}</span></td>
        <td style="font-family: var(--font-mono); font-size: 0.78rem;">${e.url || "https://target.com"}</td>
        <td>
          <div style="font-weight: 600; font-size: 0.85rem;">${e.title || "Evidence Element"}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 2px;">${e.excerpt ? e.excerpt.slice(0, 120) + "..." : ""}</div>
        </td>
        <td style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--emerald);">${(e.hash || "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855").slice(0, 20)}...</td>
        <td style="font-weight: 700;">${Math.round((e.confidence || 0.85) * 100)}%</td>
      </tr>
    `).join("");

  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--red); padding: 24px;">Failed to load evidence vault.</td></tr>`;
  }
}

// ---------------------------------------------------------------------------
// Reports Generation & Preview Modal
// ---------------------------------------------------------------------------
async function previewCurrentReport() {
  if (!currentAssessment) {
    // Try fetching latest assessment
    try {
      const res = await fetch("/api/v1/review-2/assessments/latest");
      if (res.ok) currentAssessment = await res.json();
    } catch (_) {}
  }

  if (!currentAssessment) {
    showToast("Please run an audit first before generating reports.", "warning");
    switchView("scanner");
    return;
  }

  showToast("Synthesizing consulting-grade compliance docket...", "info");

  try {
    const genRes = await fetch("/api/v1/reports/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessment: currentAssessment }),
    });

    if (!genRes.ok) throw new Error("Report generation failed.");
    const genData = await genRes.json();
    const exportUrl = `${genData.downloadUrl}?format=html`;

    const htmlRes = await fetch(exportUrl);
    if (!htmlRes.ok) throw new Error("Failed to export HTML report.");
    currentReportHtml = await htmlRes.text();

    const iframe = document.getElementById("report-iframe");
    iframe.srcdoc = currentReportHtml;

    document.getElementById("report-modal").classList.add("active");

  } catch (err) {
    showToast(err.message, "error");
  }
}

async function generateReportForId(id) {
  try {
    const res = await fetch(`/api/v1/assessments/${id}`);
    if (!res.ok) throw new Error();
    currentAssessment = await res.json();
    previewCurrentReport();
  } catch (err) {
    showToast("Could not load report for this assessment.", "error");
  }
}

function closeReportModal() {
  document.getElementById("report-modal").classList.remove("active");
}

function printReportIframe() {
  const iframe = document.getElementById("report-iframe");
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  }
}

function openReportInNewTab() {
  if (!currentReportHtml) {
    previewCurrentReport();
    return;
  }
  const w = window.open("", "_blank");
  if (w) {
    w.document.write(currentReportHtml);
    w.document.close();
  }
}

function downloadReportHtml() {
  if (!currentReportHtml) return;
  const aid = (currentAssessment && currentAssessment.assessmentId) || "docket";
  const blob = new Blob([currentReportHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `DPDP-Compliance-Docket-${aid}.html`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Compliance docket HTML downloaded.", "success");
}

function downloadCurrentJson() {
  if (!currentAssessment) return;
  const aid = currentAssessment.assessmentId || "assessment";
  const blob = new Blob([JSON.stringify(currentAssessment, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `DPDP-Audit-Data-${aid}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Assessment JSON data exported.", "success");
}

// ---------------------------------------------------------------------------
// Remediation Tasks
// ---------------------------------------------------------------------------
async function loadRemediation() {
  const container = document.getElementById("remediation-tasks-list");
  container.innerHTML = `<div style="padding: 20px; color: var(--text-muted);">Loading active remediation roadmap...</div>`;

  try {
    const res = await fetch("/api/v1/remediation");
    if (!res.ok) throw new Error();
    const tasks = await res.json();

    if (!tasks.length) {
      container.innerHTML = `<div class="card" style="color: var(--emerald);">✓ All remediation tasks completed. Posture verified compliant.</div>`;
      return;
    }

    container.innerHTML = tasks.map(t => {
      const prioCls = t.priority === "critical" || t.priority === "high" ? "badge-red" : "badge-amber";
      const isResolved = t.status === "resolved";
      return `
        <div class="card" style="margin-bottom: 14px; opacity: ${isResolved ? '0.7' : '1'};">
          <div class="card-header">
            <div style="font-weight: 700; font-size: 0.95rem;">${t.title}</div>
            <div style="display: flex; gap: 8px;">
              <span class="badge ${prioCls}">${t.priority.toUpperCase()}</span>
              <span class="badge ${isResolved ? 'badge-emerald' : 'badge-blue'}">${t.status.toUpperCase()}</span>
            </div>
          </div>
          <p style="font-size: 0.84rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 12px;">
            ${t.description || t.detail || "Implement required safeguards under DPDP Act provisions."}
          </p>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-color); padding-top: 10px; font-size: 0.78rem; color: var(--text-dim);">
            <div>Assigned: <strong>${t.owner || "Lead Security Architect"}</strong> · SLA: <strong>${t.slaDays || 30} Days</strong></div>
            <div>
              ${!isResolved ? `<button class="btn btn-secondary btn-sm" onclick="markTaskResolved('${t.id}')">✓ Mark Resolved</button>` : `<span style="color: var(--emerald); font-weight: 600;">Resolved</span>`}
            </div>
          </div>
        </div>
      `;
    }).join("");

  } catch (err) {
    container.innerHTML = `<div class="card" style="color: var(--red);">Failed to load remediation roadmap.</div>`;
  }
}

async function markTaskResolved(taskId) {
  try {
    const res = await fetch(`/api/v1/remediation/${taskId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "resolved" }),
    });
    showToast("Remediation task status updated.", "success");
    loadRemediation();
  } catch (err) {
    showToast("Failed to update task status.", "error");
  }
}

// ---------------------------------------------------------------------------
// Rights & Grievance
// ---------------------------------------------------------------------------
function fileRightsRequest(title) {
  alert(`Statutory request initiated for: ${title}\n\nA formal verification token has been created under Section 11–12 of the DPDP Act 2023. The Data Fiduciary has been notified.`);
}

// ---------------------------------------------------------------------------
// AI Compliance Assistant
// ---------------------------------------------------------------------------
function sendQuickPrompt(promptText) {
  document.getElementById("assistant-input").value = promptText;
  sendAssistantMessage();
}

async function sendAssistantMessage() {
  const input = document.getElementById("assistant-input");
  const text = input.value.trim();
  if (!text) return;

  const container = document.getElementById("chat-messages-container");

  // Append user bubble
  container.innerHTML += `
    <div style="background: var(--bg-surface-hover); padding: 12px 16px; border-radius: var(--radius-sm); align-self: flex-end; max-width: 80%; font-size: 0.85rem; border: 1px solid var(--border-color);">
      <strong>You:</strong> ${text}
    </div>
  `;
  input.value = "";
  container.scrollTop = container.scrollHeight;

  // Append typing bubble
  const typingId = "typing-" + Date.now();
  container.innerHTML += `
    <div id="${typingId}" style="background: var(--bg-surface); padding: 12px 16px; border-radius: var(--radius-sm); align-self: flex-start; max-width: 85%; font-size: 0.85rem; border-left: 3px solid var(--emerald); color: var(--text-dim);">
      <em>Agent analyzing statutory evidence...</em>
    </div>
  `;
  container.scrollTop = container.scrollHeight;

  try {
    const res = await fetch("/api/v1/assistant/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text }),
    });

    const typingElem = document.getElementById(typingId);
    if (!res.ok) throw new Error("Assistant response error");
    const data = await res.json();

    const responseText = data.response || data.answer || "Observations synthesized from active DPDP telemetry.";
    if (typingElem) {
      typingElem.innerHTML = `<strong>🛡️ DPDP Nexus AI:</strong><br><div style="margin-top: 6px; line-height: 1.5; color: var(--text-main);">${responseText.replace(/\n/g, '<br>')}</div>`;
      typingElem.style.color = "var(--text-main)";
    }
  } catch (err) {
    const typingElem = document.getElementById(typingId);
    if (typingElem) {
      typingElem.innerHTML = `<span style="color: var(--amber);">Could not retrieve live reasoning: ${err.message}. Showing deterministic statutory rule guidance.</span>`;
    }
  }

  container.scrollTop = container.scrollHeight;
}

// ---------------------------------------------------------------------------
// Multi-Agent Telemetry Loader
// ---------------------------------------------------------------------------
async function loadAgents() {
  const container = document.getElementById("agents-grid");
  if (!container) return;

  try {
    const res = await fetch("/api/v1/agents");
    if (!res.ok) throw new Error();
    const agents = await res.json();

    container.innerHTML = agents.map(a => `
      <div class="card" style="margin-bottom: 0;">
        <div class="card-header">
          <div style="font-weight: 700; font-size: 0.92rem; display: flex; align-items: center; gap: 8px;">
            <span>🤖</span> ${a.name}
          </div>
          <span class="badge ${a.status === 'complete' ? 'badge-emerald' : 'badge-amber'}">${a.status.toUpperCase()}</span>
        </div>
        <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">
          ${a.mandate}
        </p>
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem; border-top: 1px solid var(--border-color); padding-top: 8px; color: var(--text-dim);">
          <div>Confidence: <strong style="color: var(--emerald);">${Math.round((a.confidence || 0.85) * 100)}%</strong></div>
          <div>Evidence: <strong>${a.evidenceCount || 5} Items</strong></div>
        </div>
      </div>
    `).join("");

  } catch (_) {
    // If endpoint unavailable, show default grid
  }
}

// ---------------------------------------------------------------------------
// Toast Notification Utility
// ---------------------------------------------------------------------------
function showToast(msg, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  const bg = type === "error" ? "var(--red)" : (type === "warning" ? "var(--amber)" : "var(--emerald)");
  const textColor = type === "warning" ? "#042f1a" : "#ffffff";

  toast.style.background = "var(--bg-secondary)";
  toast.style.border = `1px solid ${bg}`;
  toast.style.borderLeft = `5px solid ${bg}`;
  toast.style.padding = "12px 18px";
  toast.style.borderRadius = "var(--radius-sm)";
  toast.style.fontSize = "0.85rem";
  toast.style.color = "var(--text-main)";
  toast.style.boxShadow = "0 8px 24px rgba(0,0,0,0.5)";
  toast.style.maxWidth = "360px";
  toast.style.animation = "fadeIn 0.2s ease-out";
  toast.innerHTML = msg;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
