/**
 * Descriptions and privacy tips for every data point.
 * Displayed when the user clicks a card.
 */

export interface DataPointInfo {
  description: string;
  tip: string;
}

export const INFO: Record<string, DataPointInfo> = {
  /* ── System ── */

  os: {
    description:
      "Your operating system is sent to every website through the User-Agent header. This lets sites tailor content and detect your platform.",
    tip: "Most browsers cannot spoof the OS without extensions. Firefox allows changing the User-Agent via about:config (general.useragent.override).",
  },
  browser: {
    description:
      "The browser name and version are exposed via the User-Agent string and JavaScript navigator APIs. Sites use this for feature detection and targeting.",
    tip: "Consider using Firefox or Brave, which offer fingerprinting protection. Avoid revealing your exact version by keeping it current — being on the latest version blends in with more users.",
  },
  platform: {
    description:
      "The platform string (e.g., 'Win32', 'MacIntel') tells sites your underlying system architecture. Combined with other signals it helps fingerprint you.",
    tip: "Chromium-based browsers expose 'navigator.userAgentData.platform'. Firefox lets you spoof this via the 'general.platform.override' preference.",
  },
  formFactor: {
    description:
      "Whether your device is classified as mobile or desktop. This is derived from the User-Agent and screen dimensions.",
    tip: "Desktop browsers can appear as mobile using DevTools, but real mobile detection also uses touch support and screen size, which are harder to fake.",
  },

  /* ── Hardware ── */

  cores: {
    description:
      "'navigator.hardwareConcurrency' reveals your CPU core count. This is a stable fingerprinting signal that rarely changes.",
    tip: "Chrome 89+ limits the reported value to the number of cores available to the page (not total). Firefox allows overriding via 'dom.maxHardwareConcurrency' in about:config.",
  },
  ram: {
    description:
      "'navigator.deviceMemory' (Chrome only) exposes the approximate device RAM in GB. This is a coarse but useful fingerprinting signal.",
    tip: "This API is Chrome-only and can be blocked via browser settings. In Chrome, disable the experimental-web-platform-features flag or use an extension that spoofs navigator properties.",
  },
  gpu: {
    description:
      "WebGL exposes your GPU model and driver via the 'WEBGL_debug_renderer_info' extension. This is one of the most unique fingerprinting signals available.",
    tip: "Brave and Tor Browser block this extension by default. In Firefox, set 'webgl.enable-debug-renderer-info' to false. You can also use a WebGL-blocking extension.",
  },
  gpuTextures: {
    description:
      "WebGL rendering limits like max texture size and viewport dimensions vary by GPU and driver, adding another unique signature.",
    tip: "Same mitigations as GPU vendor/renderer — blocking WebGL debug info in Brave, Firefox, or via extensions prevents this.",
  },
  gpuShaders: {
    description:
      "Shader precision and antialiasing mode are additional WebGL parameters that differ per device and driver configuration.",
    tip: "Blocking WebGL debug extensions also prevents these from being read. Consider canvas and WebGL fingerprinting blockers.",
  },
  battery: {
    description:
      "The Battery API (navigator.getBattery()) exposes charge level and charging status. Researchers have shown battery level can be used to re-identify users across short timespans.",
    tip: "Firefox removed this API in v52. Chrome still supports it. Use the '#block-battery-api' flag or an extension that spoofs battery data.",
  },

  /* ── Display ── */

  resolution: {
    description:
      "Your screen resolution is available via 'screen.width' and 'screen.height'. Combined with color depth, it forms a strong fingerprinting signal.",
    tip: "Common resolutions (1920×1080, 1366×768) blend in better. Using a non-default zoom level or window size actually makes you MORE identifiable.",
  },
  orientation: {
    description:
      "Screen orientation (landscape/portrait) is exposed via 'screen.orientation.type'. On mobile this changes frequently and can be tracked.",
    tip: "Nothing you can do here — orientation is inherent to how you hold your device. On desktop it's always landscape.",
  },
  color: {
    description:
      "Color depth (typically 24-bit or 30-bit) and color gamut (sRGB, Display P3, Rec. 2020) are exposed via screen properties and CSS media queries.",
    tip: "Wide-gamut displays (P3, Rec. 2020) are still uncommon, making them a distinguishing signal. No practical way to spoof this currently.",
  },
  touch: {
    description:
      "Touch support and max touch points are exposed via 'navigator.maxTouchPoints' and the 'ontouchstart' property. This distinguishes mobile from desktop.",
    tip: "Some browsers let you spoof touch support in DevTools. Firefox has 'dom.w3c_touch_events.enabled' in about:config.",
  },
  pointer: {
    description:
      "CSS media queries '(pointer: fine/coarse)' and '(hover: hover)' reveal your input device type. Touchscreens, mice, and styluses each report differently.",
    tip: "This is passive — there's no API to block. Using a mouse on a touch device or vice versa makes you more unique.",
  },
  darkMode: {
    description:
      "The '(prefers-color-scheme: dark)' media query tells sites whether you use dark mode. This is a surprisingly useful tracking signal.",
    tip: "Some browsers let you set this per-site. Randomizing it reduces tracking but may break site layouts.",
  },
  reducedMotion: {
    description:
      "The '(prefers-reduced-motion: reduce)' media query reveals your accessibility preference. Fewer than 10% of users enable this, making it distinctive.",
    tip: "Only enable this if you genuinely need it. Using it just for privacy ironically makes you more identifiable.",
  },

  /* ── Network ── */

  connection: {
    description:
      "The Network Information API reveals your connection type (4G, 3G, 2G) and speed. This can be used to estimate your location or detect VPN usage.",
    tip: "Firefox and Safari don't support this API. In Chrome it can't be disabled without extensions. A VPN doesn't hide your network type.",
  },
  webrtc: {
    description:
      "WebRTC can leak your local IP address even behind a VPN, through STUN/ICE requests that bypass normal DNS resolution.",
    tip: "Disable WebRTC in your browser: Firefox (media.peerconnection.enabled → false), Chrome (use extensions like WebRTC Leak Prevent). Or use a VPN that also blocks WebRTC.",
  },
  ip: {
    description:
      "Your public IP address reveals your general geographic location and ISP. Every website you visit can see this.",
    tip: "Use a VPN or Tor Browser to hide your IP. Be aware that WebRTC can still leak your real IP even when using a VPN if not configured correctly.",
  },
  isp: {
    description:
      "Your ISP or organization is visible through your IP address's WHOIS/ASN data. This can identify your workplace, school, or home ISP.",
    tip: "A VPN masks both your IP and ISP. Tor Browser provides the strongest protection by routing through multiple nodes.",
  },
  location: {
    description:
      "Your approximate location (city, region, country) is derived from your IP address. Accuracy varies from city-level to country-level.",
    tip: "Use a VPN to change your apparent location. Tor Browser also prevents location leaks. Be aware that combining timezone + language + IP can narrow down location significantly.",
  },
  timezone: {
    description:
      "Your timezone is exposed via JavaScript's Intl.DateTimeFormat. It reveals your approximate longitude and can confirm your IP-based location.",
    tip: "Firefox lets you spoof the timezone via 'privacy.resistFingerprinting'. Tor Browser does this by default. Without that, there's no per-site override.",
  },

  /* ── Language ── */

  language: {
    description:
      "Your primary language is exposed via 'navigator.language'. It reveals your locale and language preferences.",
    tip: "Multiple languages are more identifying than just one. Firefox's 'privacy.resistFingerprinting' rounds languages to en-US.",
  },
  languages: {
    description:
      "Your full list of accepted languages is sent in the Accept-Language HTTP header and available via 'navigator.languages'. The more languages, the more unique you are.",
    tip: "Reduce your language list to just 1-2 common ones. In Firefox, set 'intl.accept_languages'. Chrome uses system language settings.",
  },

  /* ── Privacy ── */

  cookies: {
    description:
      "Whether cookies are enabled or disabled. Most tracking relies on cookies, but disabling them doesn't prevent fingerprinting.",
    tip: "Disabling cookies helps with tracking but won't stop fingerprinting. Use browser's built-in tracking protection or uBlock Origin for better protection.",
  },
  dnt: {
    description:
      "The Do Not Track header signals your tracking preference to websites. However, it's widely ignored and ironically can be used as a fingerprinting signal itself.",
    tip: "DNT is largely ineffective. Modern browsers have deprecated it in favor of Global Privacy Control (GPC). Brave, Firefox, and Safari have their own tracking protection instead.",
  },
  webdriver: {
    description:
      "'navigator.webdriver' is true when the browser is under automated control (e.g., Selenium, Puppeteer). Normal users should never have this enabled.",
    tip: "If this shows Active, you're likely running automation software. Close any browser automation tools and restart your browser normally.",
  },
  invertedColors: {
    description:
      "The '(inverted-colors: inverted)' media query detects OS-level color inversion. This is very rare and highly identifying.",
    tip: "Only use color inversion if you genuinely need it for accessibility. It's an uncommon setting that stands out in fingerprints.",
  },

  /* ── Capabilities ── */

  capabilities: {
    description:
      "Your browser exposes which Web APIs are available. Each combination of supported/unsupported APIs creates a unique signature.",
    tip: "Firefox's 'privacy.resistFingerprinting' and Tor Browser reduce API surface. Brave blocks many fingerprinting APIs by default. No fine-grained per-API control exists in most browsers.",
  },

  /* ── Fingerprint ── */

  canvasFingerprint: {
    description:
      "A canvas fingerprint is generated by rendering text and shapes and hashing the pixel output. It differs per GPU, driver, and browser — even small differences produce a unique hash.",
    tip: "Brave and Tor Browser block canvas fingerprinting by prompting or returning a blank image. Firefox has 'privacy.resistFingerprinting'. Canvas blocker extensions also work.",
  },
  combinedHash: {
    description:
      "The combined hash blends multiple signals (WebGL, canvas, screen, platform, timezone, etc.) into a single ID. It represents how a fingerprinting script would identify you.",
    tip: "No single fix prevents this. Use a privacy-focused browser (Brave, Tor, Firefox with resistFingerprinting) that normalizes or blocks fingerprinting APIs across the board.",
  },
  uniqueness: {
    description:
      "This score estimates how uniquely identifiable your browser configuration is based on all detected signals. Higher means fewer browsers share your exact fingerprint.",
    tip: "To lower your score: use common screen resolutions, reduce accepted languages, block WebGL/canvas APIs, and use a VPN. Browsers like Brave and Tor do most of this automatically.",
  },
};
