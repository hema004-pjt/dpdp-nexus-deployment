// Options script
const DEFAULT_BACKEND = "https://dpdp-nexus-web.vercel.app";
const DEFAULT_DASHBOARD = "https://dpdp-nexus-web.vercel.app/nexus/dashboard";

function normalizeBackendUrl(url) {
  const clean = (url || "").trim().replace(/\/+$/, "");
  if (!clean || clean.includes("dpdp-nexus.onrender.com")) return DEFAULT_BACKEND;
  return clean;
}

const backendInput = document.getElementById("backendInput");
const dashboardInput = document.getElementById("dashboardInput");
const badgeCheckbox = document.getElementById("badgeCheckbox");
const saveBtn = document.getElementById("saveBtn");
const resetBtn = document.getElementById("resetBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const historyContainer = document.getElementById("historyContainer");

function load() {
  chrome.storage.local.get(["backend", "dashboard", "enableInPageBadge", "scanHistory"], (data) => {
    backendInput.value = normalizeBackendUrl(data.backend);
    dashboardInput.value = data.dashboard && !data.dashboard.includes("localhost:3000")
      ? data.dashboard
      : DEFAULT_DASHBOARD;
    badgeCheckbox.checked = data.enableInPageBadge !== false;
    renderHistory(data.scanHistory || []);
  });
}

function renderHistory(items) {
  if (!items || items.length === 0) {
    historyContainer.innerHTML = '<p style="color: #9ab0c7; font-size: 13px;">No history recorded yet.</p>';
    return;
  }
  let html = `
    <table class="history-table">
      <thead>
        <tr>
          <th>Target URL</th>
          <th>Score</th>
          <th>Band</th>
          <th>Timestamp</th>
        </tr>
      </thead>
      <tbody>
  `;
  for (const item of items) {
    const scoreColor = item.score >= 80 ? "#34d399" : (item.score >= 60 ? "#fbbf24" : "#f87171");
    html += `
      <tr>
        <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.url}</td>
        <td style="color: ${scoreColor}; font-weight: 700;">${item.score}/100</td>
        <td style="text-transform: capitalize;">${item.band || "—"}</td>
        <td style="color: #9ab0c7;">${new Date(item.scannedAt).toLocaleDateString()}</td>
      </tr>
    `;
  }
  html += `</tbody></table>`;
  historyContainer.innerHTML = html;
}

saveBtn.onclick = () => {
  const backend = normalizeBackendUrl(backendInput.value);
  const dashboard = dashboardInput.value.trim().replace(/\/+$/, "") || DEFAULT_DASHBOARD;
  const enableInPageBadge = badgeCheckbox.checked;
  backendInput.value = backend;
  dashboardInput.value = dashboard;

  chrome.storage.local.set({ backend, dashboard, enableInPageBadge }, () => {
    saveBtn.textContent = "✓ Settings Saved!";
    setTimeout(() => { saveBtn.textContent = "Save Settings"; }, 1500);
  });
};

resetBtn.onclick = () => {
  backendInput.value = DEFAULT_BACKEND;
  dashboardInput.value = DEFAULT_DASHBOARD;
  badgeCheckbox.checked = true;
  chrome.storage.local.set({
    backend: DEFAULT_BACKEND,
    dashboard: DEFAULT_DASHBOARD,
    enableInPageBadge: true
  }, () => {
    resetBtn.textContent = "✓ Reset";
    setTimeout(() => { resetBtn.textContent = "Reset to Defaults"; }, 1200);
  });
};

clearHistoryBtn.onclick = () => {
  chrome.storage.local.set({ scanHistory: [] }, () => {
    renderHistory([]);
  });
};

load();
