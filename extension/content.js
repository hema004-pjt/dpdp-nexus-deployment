// DPDP Nexus — In-page Privacy Intelligence Indicator
(function () {
  // Avoid duplicate injection
  if (window.__DPDP_NEXUS_INJECTED__) return;
  window.__DPDP_NEXUS_INJECTED__ = true;

  // Check if floating badge is enabled
  chrome.storage.local.get(["enableInPageBadge", "scanHistory"], (settings) => {
    if (settings.enableInPageBadge === false) return;

    // Check if we already have a score for this URL
    const currentUrl = window.location.href;
    const history = settings.scanHistory || [];
    const match = history.find((h) => currentUrl.startsWith(h.url) || h.url.startsWith(window.location.origin));

    if (match) {
      renderFloatingBadge(match.score, match.band);
    }
  });

  // Listen for background scan events
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "DPDP_SCAN_RESULT" && msg.data) {
      renderFloatingBadge(msg.data.score, msg.data.band);
    }
  });

  function renderFloatingBadge(score, band) {
    const existing = document.getElementById("dpdp-nexus-floating-badge");
    if (existing) existing.remove();

    const host = document.createElement("div");
    host.id = "dpdp-nexus-floating-badge";
    host.style.position = "fixed";
    host.style.bottom = "20px";
    host.style.right = "20px";
    host.style.zIndex = "2147483647";
    host.style.fontFamily = "system-ui, -apple-system, sans-serif";

    const shadow = host.attachShadow({ mode: "open" });
    const scoreVal = score ?? 0;
    const toneColor = scoreVal >= 80 ? "#17795a" : (scoreVal >= 60 ? "#b0841a" : "#a32a1e");

    shadow.innerHTML = `
      <style>
        .pill {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(20, 19, 16, 0.94);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 9999px;
          padding: 6px 14px 6px 10px;
          color: #f5f0e8;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          user-select: none;
        }
        .pill:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0,0,0,0.4);
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: ${toneColor};
          box-shadow: 0 0 8px ${toneColor};
        }
        .score {
          font-weight: 700;
          font-size: 13px;
          color: ${toneColor};
          font-family: ui-monospace, monospace;
        }
        .label {
          font-size: 11px;
          font-weight: 500;
          opacity: 0.85;
          letter-spacing: 0.02em;
        }
        .close {
          margin-left: 4px;
          font-size: 14px;
          opacity: 0.5;
          cursor: pointer;
        }
        .close:hover { opacity: 1; }
      </style>
      <div class="pill" title="Click to view full DPDP compliance report">
        <span class="dot"></span>
        <span class="score">${scoreVal}</span>
        <span class="label">DPDP Nexus</span>
        <span class="close" id="closeBtn">×</span>
      </div>
    `;

    shadow.getElementById("closeBtn").onclick = (e) => {
      e.stopPropagation();
      host.remove();
    };

    shadow.querySelector(".pill").onclick = () => {
      chrome.runtime.sendMessage({ action: "OPEN_DASHBOARD" });
    };

    document.documentElement.appendChild(host);
  }
})();
