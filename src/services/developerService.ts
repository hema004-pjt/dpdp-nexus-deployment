import { demoResolve } from "@/lib/async";

export interface DomScanRow {
  selector: string;
  category: string;
  required: boolean;
  autocomplete: string | null;
  label: string | null;
  note: string;
}

export interface DevScanResult {
  url: string;
  fields: DomScanRow[];
  consentControls: { selector: string; kind: string; defaultState: string; note: string }[];
  thirdPartyRequests: { host: string; type: string; preConsent: boolean }[];
  privacyLinks: { text: string; href: string; found: boolean }[];
  demo: true;
}

/**
 * STAGE 2 → POST endpoints.developer.scan with the page source or a
 * headless-browser session id. Stage 1 returns the fixed demo page result.
 */
export async function runDomPrivacyScan(url: string): Promise<DevScanResult> {
  return demoResolve(
    {
      url,
      demo: true as const,
      fields: [
        { selector: "input[name='full_name']", category: "Name", required: true, autocomplete: "name", label: "Full name", note: "Labelled and autocomplete-tagged. No issues detected." },
        { selector: "input[type='email']", category: "Email", required: true, autocomplete: "email", label: "Email address", note: "Value observed in an outbound advertising payload as a SHA-256 hash." },
        { selector: "input[name='phone']", category: "Phone", required: true, autocomplete: "tel", label: "Mobile number", note: "No purpose statement adjacent to the field and none in the notice." },
        { selector: "input[name='dob']", category: "Date of birth", required: true, autocomplete: null, label: "Date of birth", note: "Required with no stated purpose. Candidate for removal." },
        { selector: "input[name='address_line1']", category: "Address", required: true, autocomplete: "address-line1", label: "Address line 1", note: "Forwarded to the logistics endpoint at order confirmation." },
        { selector: "input[name='marketing_optin']", category: "Preference", required: false, autocomplete: null, label: "Send me offers and updates", note: "Renders checked. Should ship unchecked." },
      ],
      consentControls: [
        { selector: "#cookie-banner button.accept", kind: "Accept all", defaultState: "visible, filled, 148×44px", note: "Primary emphasis." },
        { selector: "#cookie-banner a.manage", kind: "Manage preferences", defaultState: "visible, text link, 92×28px", note: "Only route to declining." },
        { selector: "#pref-panel input[name='optional']", kind: "Optional purposes toggle", defaultState: "off", note: "Single toggle covering three purposes." },
      ],
      thirdPartyRequests: [
        { host: "collect.metrikstack.io", type: "Analytics", preConsent: true },
        { host: "px.adloomnetwork.com", type: "Advertising", preConsent: true },
        { host: "cdn.replaykit.co", type: "Session replay", preConsent: true },
        { host: "checkout.paynimbus-demo.in", type: "Payment", preConsent: false },
        { host: "tag.unlabelled-cdn.net", type: "Unattributed", preConsent: true },
      ],
      privacyLinks: [
        { text: "Privacy Policy", href: "/privacy-policy", found: true },
        { text: "Cookie Policy", href: "/cookie-policy", found: true },
        { text: "Privacy Preferences", href: "#", found: false },
        { text: "Grievance contact", href: "mailto:grievance@anvayaretail.in", found: true },
      ],
    },
    900,
  );
}
