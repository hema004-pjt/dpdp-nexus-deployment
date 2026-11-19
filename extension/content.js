// DPDP Nexus — Privacy Intelligence Content Script (Manifest V3)
// Performs DOM-based privacy detection and reports to popup on request.

(function () {
  if (window.__DPDP_NEXUS_INJECTED__) return;
  window.__DPDP_NEXUS_INJECTED__ = true;

  // ── 1. DOM-based Privacy Intelligence ────────────────────────────────
  function extractPagePrivacyMeta() {
    const links = Array.from(document.querySelectorAll("a[href]"));

    // Privacy policy detection
    const privacyPatterns = /privacy|datenschutz|politique.de.confidential|निजता|गोपनीयता/i;
    const cookiePatterns   = /cookie|consent|gdpr|ccpa|preferences/i;
    const termsPatterns    = /terms|conditions|legal|tos/i;
    const dpoPatterns      = /dpo|data.protection.officer|contact/i;

    function findLink(pattern) {
      const match = links.find(a =>
        pattern.test(a.textContent) || pattern.test(a.getAttribute("href") || "")
      );
      return match ? (match.getAttribute("href") || "").trim() : null;
    }

    const privacyLink = findLink(privacyPatterns);
    const cookieLink  = findLink(cookiePatterns);
    const termsLink   = findLink(termsPatterns);
    const dpoLink     = findLink(dpoPatterns);

    // Cookie banner detection
    const cookieBannerSelectors = [
      "#cookiebanner", ".cookie-banner", ".cookie-consent", "#gdpr-banner",
      "#cookie-notice", ".cc-banner", "[id*='cookie']", "[class*='consent']",
      "[data-cookiebanner]", ".cookiebar", "#onetrust-banner-sdk",
      ".CookieConsent", "#CookieConsent", "#cookie-law-info-bar"
    ];
    const hasCookieBanner = cookieBannerSelectors.some(sel => document.querySelector(sel));

    // Known tracking / analytics scripts
    const trackerMap = {
      "google-analytics.com": "Google Analytics",
      "googletagmanager.com": "Google Tag Manager",
      "doubleclick.net": "Google DoubleClick",
      "facebook.net": "Facebook Pixel",
      "connect.facebook.net": "Facebook Pixel",
      "hotjar.com": "Hotjar",
      "clarity.ms": "Microsoft Clarity",
      "mixpanel.com": "Mixpanel",
      "segment.com": "Segment",
      "amplitude.com": "Amplitude",
      "analytics.google.com": "GA4",
      "keen.io": "Keen.io",
    };

    const detectedTrackers = [];
    document.querySelectorAll("script[src]").forEach(script => {
      const src = script.getAttribute("src") || "";
      for (const [domain, label] of Object.entries(trackerMap)) {
        if (src.includes(domain) && !detectedTrackers.includes(label)) {
          detectedTrackers.push(label);
        }
      }
    });

    // Cookie inspection (non-HttpOnly cookies visible to JS)
    const jsCookies = document.cookie
      .split(";")
      .map(c => c.trim().split("=")[0])
      .filter(Boolean)
      .slice(0, 8);

    // Forms with personal data fields
    const personalDataInputTypes = ["email", "tel", "text", "password", "number"];
    const personalDataKeywords   = /name|email|phone|mobile|address|dob|birth|aadhar|pan|passport|pincode|zip|city|state|age/i;
    const forms = Array.from(document.querySelectorAll("form"));
    let personalDataFormsCount = 0;
    forms.forEach(form => {
      const inputs = form.querySelectorAll("input, textarea");
      for (const input of inputs) {
        const name  = input.getAttribute("name")  || "";
        const id    = input.getAttribute("id")    || "";
        const label = input.getAttribute("placeholder") || "";
        if (personalDataKeywords.test(`${name} ${id} ${label}`)) {
          personalDataFormsCount++;
          break;
        }
      }
    });

    return {
      domain: window.location.hostname,
      url: window.location.href,
      privacyPolicyLink: privacyLink,
      cookiePolicyLink: cookieLink,
      termsLink: termsLink,
      dpoContactLink: dpoLink,
      hasCookieBanner,
      detectedTrackers,
      jsCookieCount: jsCookies.length,
      jsCookieSample: jsCookies.slice(0, 4),
      personalDataFormsCount,
      totalForms: forms.length,
      pageTitle: document.title,
    };
  }

  // ── 2. Listen for popup requests ──────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.action === "DPDP_GET_PAGE_PRIVACY_META") {
      try {
        const meta = extractPagePrivacyMeta();
        sendResponse({ success: true, data: meta });
      } catch (err) {
        sendResponse({ success: false, error: String(err) });
      }
      return true; // keep channel open for async
    }

    if (msg.action === "DPDP_SCAN_RESULT" && msg.data) {
      renderFloatingBadge(msg.data.score, msg.data.band);
    }
  });

  // ── 3. Floating Badge (shown when prior assessment exists) ────────────
  chrome.storage.local.get(["enableInPageBadge", "scanHistory"], (settings) => {
    if (settings.enableInPageBadge === false) return;
    const history = settings.scanHistory || [];
    const match = history.find(h =>
      window.location.href.startsWith(h.url) ||
      h.url.startsWith(window.location.origin)
    );
    if (match) renderFloatingBadge(match.score, match.band);
  });

  function renderFloatingBadge(score, band) {
    const existing = document.getElementById("dpdp-nexus-floating-badge");
    if (existing) existing.remove();

    const host = document.createElement("div");
    host.id = "dpdp-nexus-floating-badge";
    Object.assign(host.style, {
      position: "fixed", bottom: "20px", right: "20px",
      zIndex: "2147483647", fontFamily: "system-ui, -apple-system, sans-serif",
    });

    const shadow = host.attachShadow({ mode: "open" });
    const scoreVal = Math.max(0, Math.min(100, score ?? 0));
    const toneColor = scoreVal >= 80 ? "#17795a" : scoreVal >= 60 ? "#b0841a" : "#a32a1e";
    const bandText  = (band || (scoreVal >= 80 ? "low" : scoreVal >= 60 ? "moderate" : "high")).toUpperCase();

    shadow.innerHTML = `
      <style>
        .pill {
          display: flex; align-items: center; gap: 8px;
          background: rgba(20,19,16,0.95); backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.12); border-radius: 9999px;
          padding: 6px 14px 6px 10px; color: #f5f0e8;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
          cursor: pointer; user-select: none;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .pill:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(0,0,0,0.4); }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: ${toneColor}; box-shadow: 0 0 8px ${toneColor}; }
        .score { font-weight: 800; font-size: 13px; color: ${toneColor}; font-family: ui-monospace, monospace; }
        .band { font-size: 9px; letter-spacing: 0.08em; opacity: 0.75; font-weight: 600; }
        .label { font-size: 11px; font-weight: 500; opacity: 0.85; }
        .close { margin-left: 4px; font-size: 14px; opacity: 0.5; cursor: pointer; }
        .close:hover { opacity: 1; }
      </style>
      <div class="pill" title="DPDP Nexus Privacy Score — Click to view report">
        <span class="dot"></span>
        <div>
          <div class="score">${scoreVal}</div>
          <div class="band">${bandText}</div>
        </div>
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
