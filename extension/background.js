// DPDP Nexus — Manifest V3 Background Service Worker
const DEFAULT_BACKEND = "https://dpdp-nexus-web.vercel.app";
const DEFAULT_DASHBOARD = "https://dpdp-nexus-web.vercel.app/nexus/dashboard";

function normalizeBackendUrl(url) {
  const clean = (url || "").trim().replace(/\/+$/, "");
  if (!clean || clean.includes("dpdp-nexus.onrender.com")) return DEFAULT_BACKEND;
  return clean;
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("[DPDP Nexus Background] Service Worker installed.");
  
  // Initialize storage defaults if not set or migrate deprecated endpoints
  chrome.storage.local.get(["backend", "dashboard", "autoBadge", "scanHistory"], (data) => {
    const updates = {};
    if (!data.backend || data.backend.includes("dpdp-nexus.onrender.com")) updates.backend = DEFAULT_BACKEND;
    if (!data.dashboard || data.dashboard.includes("localhost:3000")) updates.dashboard = DEFAULT_DASHBOARD;
    if (data.autoBadge === undefined) updates.autoBadge = true;
    if (!data.scanHistory) updates.scanHistory = [];
    if (Object.keys(updates).length > 0) {
      chrome.storage.local.set(updates);
    }
  });

  // Create context menu for quick scanning
  try {
    chrome.contextMenus.create({
      id: "dpdp_nexus_scan_page",
      title: "Evaluate DPDP Act Compliance for this Page",
      contexts: ["page", "link"]
    });
  } catch (err) {
    console.warn("Context menu registration:", err);
  }
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === "dpdp_nexus_scan_page") {
    const targetUrl = info.linkUrl || info.pageUrl || tab?.url;
    if (targetUrl && /^https?:\/\//i.test(targetUrl)) {
      await runBackgroundScan(targetUrl, tab?.id);
    }
  }
});

// Background Scan Execution
async function runBackgroundScan(url, tabId) {
  const settings = await chrome.storage.local.get(["backend", "dashboard", "scanHistory"]);
  const backend = normalizeBackendUrl(settings.backend);
  const history = settings.scanHistory || [];

  try {
    // Show loading badge
    if (tabId) {
      chrome.action.setBadgeText({ text: "...", tabId });
      chrome.action.setBadgeBackgroundColor({ color: "#e8912b", tabId });
    }

    const response = await fetch(`${backend}/api/v1/review-2/assessments/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: url,
        assessment_id: `ext_bg_${Date.now()}`
      })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Cache result in history
    history.unshift({
      id: data.assessmentId || data.assessment_id,
      url: url,
      score: data.score,
      band: data.band,
      scannedAt: new Date().toISOString()
    });
    if (history.length > 30) history.pop();
    await chrome.storage.local.set({ scanHistory: history });

    // Update badge on tab
    if (tabId) {
      const score = data.score ?? 0;
      const color = score >= 80 ? "#17795a" : (score >= 60 ? "#b0841a" : "#a32a1e");
      chrome.action.setBadgeText({ text: `${score}`, tabId });
      chrome.action.setBadgeBackgroundColor({ color, tabId });
    }

    // Notify content script if present
    if (tabId) {
      chrome.tabs.sendMessage(tabId, { action: "DPDP_SCAN_RESULT", data }).catch(() => {});
    }
  } catch (err) {
    console.error("Background scan error:", err);
    if (tabId) {
      chrome.action.setBadgeText({ text: "ERR", tabId });
      chrome.action.setBadgeBackgroundColor({ color: "#a32a1e", tabId });
    }
  }
}

// Message Listener from popup or content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "TRIGGER_SCAN") {
    runBackgroundScan(message.url, sender.tab?.id)
      .then((res) => sendResponse({ success: true, res }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // async response
  }
  if (message.action === "GET_LATEST_ASSESSMENT") {
    chrome.storage.local.get(["scanHistory"], (data) => {
      sendResponse({ history: data.scanHistory || [] });
    });
    return true;
  }
  if (message.action === "OPEN_DASHBOARD") {
    chrome.storage.local.get(["dashboard"], (data) => {
      const target = data.dashboard && !data.dashboard.includes("localhost:3000")
        ? data.dashboard
        : DEFAULT_DASHBOARD;
      chrome.tabs.create({ url: target });
    });
    return false;
  }
});
