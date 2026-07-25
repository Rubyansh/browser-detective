import type {
  BatteryInfo,
  CapabilityFlags,
  DisplayCapability,
  FingerprintInfo,
  GraphicsInfo,
  GpuRenderInfo,
  HardwareInfo,
  IpInfo,
  LocaleInfo,
  NetworkInfo,
  PlatformInfo,
  PointerInfo,
  PreferencesInfo,
  ScreenInfo,
  TimezoneInfo,
  TouchInfo,
  WebRTCInfo,
} from "./types";

/* ══════════════════════════════════════════════
   Leak / Privacy-Exposure Score (0–100)
   ══════════════════════════════════════════════ */

/**
 * Calculate a "privacy exposure" score — how much uniquely
 * identifiable information the browser is leaking via its APIs.
 * Higher = more fingerprintable / exposed.
 */
export function calculateLeakScore(data: {
  screen: ScreenInfo;
  graphics: GraphicsInfo;
  webrtc: WebRTCInfo;
  timezone: TimezoneInfo;
  touch: TouchInfo;
  battery: BatteryInfo;
  hardware: HardwareInfo;
  preferences: PreferencesInfo;
  locale: LocaleInfo;
  capabilities: CapabilityFlags;
  pointer: PointerInfo;
  displayCap: DisplayCapability;
  platform: PlatformInfo;
  isMobile: boolean;
}): number {
  let score = 0;

  /* ── Capability exposure (~35 max) ── */
  if (data.webrtc.supported) score += 6;
  if (data.graphics.supported) score += 8;
  if (data.battery.supported) score += 5;
  if (data.capabilities.audioContext) score += 4;
  if (data.capabilities.serviceWorker) score += 3;
  if (data.touch.supported) score += 4;
  if (data.capabilities.virtualKeyboard) score += 2;
  if (data.capabilities.bluetooth) score += 1;
  if (data.capabilities.usb) score += 1;
  if (data.capabilities.serial) score += 1;

  /* ── Configuration uniqueness (~35 max) ── */

  // Screen resolution rarity
  const commonResolutions = [
    "1920x1080",
    "1366x768",
    "1536x864",
    "1440x900",
    "2560x1440",
    "3840x2160",
    "1280x720",
    "1600x900",
  ];
  const res = `${data.screen.width}x${data.screen.height}`;
  if (!commonResolutions.includes(res)) score += 8;

  // Color depth
  if (data.screen.colorDepth !== 24) score += 3;

  // RAM
  if (typeof data.hardware.ram === "number") {
    if (data.hardware.ram >= 16) score += 5;
    else if (data.hardware.ram >= 8) score += 3;
  }

  // CPU cores
  if (typeof data.hardware.cores === "number") {
    if (data.hardware.cores > 8) score += 4;
    else if (data.hardware.cores > 4) score += 2;
  }

  // Languages
  if (data.locale.languages.length > 1) score += 5;
  if (!data.locale.primary.startsWith("en")) score += 3;

  // Timezone rarity
  const commonTimezones = [
    "UTC",
    "America/New_York",
    "America/Los_Angeles",
    "America/Chicago",
    "Europe/London",
    "Europe/Berlin",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Asia/Kolkata",
    "Australia/Sydney",
    "Europe/Paris",
  ];
  if (!commonTimezones.includes(data.timezone.timezone)) score += 4;

  // Unusual pointer type for the device
  if (data.pointer.type === "coarse" && !data.isMobile) score += 5;

  /* ── Privacy preference irony (~15 max) ── */
  if (data.capabilities.doNotTrack === true) score += 5;
  if (data.preferences.prefersReducedMotion) score += 4;
  if (data.capabilities.cookiesEnabled === false) score -= 5;
  if (data.displayCap.invertedColors) score += 3;

  /* ── Automation / bot detection ── */
  if (data.capabilities.webDriver) score += 20;

  /* ── Jitter (tiny, to keep it interesting) ── */
  score += Math.floor(Math.random() * 5);

  return Math.max(0, Math.min(100, score));
}

/**
 * Convert a numeric leak score to a label.
 */
export function leakLabel(
  score: number
): "low" | "moderate" | "elevated" | "high" | "critical" {
  if (score < 20) return "low";
  if (score < 40) return "moderate";
  if (score < 60) return "elevated";
  if (score < 80) return "high";
  return "critical";
}

/**
 * Get a color hex for a leak score.
 */
export function leakColor(score: number): string {
  if (score < 20) return "#00ff9d";
  if (score < 40) return "#56e4a0";
  if (score < 60) return "#ffd000";
  if (score < 80) return "#ff7b00";
  return "#ff003c";
}

/* ══════════════════════════════════════════════
   UA parsing (unchanged)
   ══════════════════════════════════════════════ */

export function parseUserAgent(ua: string): {
  os: string;
  browser: string;
  browserVersion: string;
} {
  let os = "Unknown";
  let browser = "Unknown";
  let version = "";

  if (/Windows/.test(ua)) os = "Windows";
  else if (/Mac OS X/.test(ua)) os = "macOS";
  else if (/Android/.test(ua)) os = "Android";
  else if (/Linux/.test(ua)) os = "Linux";
  else if (/iPhone|iPad/.test(ua)) os = "iOS";
  else if (/CrOS/.test(ua)) os = "ChromeOS";

  const edgeMatch = ua.match(/Edg\/([\d.]+)/);
  const chromeMatch = ua.match(/Chrome\/([\d.]+)/);
  const firefoxMatch = ua.match(/Firefox\/([\d.]+)/);
  const safariMatch = ua.match(/Version\/([\d.]+).*Safari/);

  if (edgeMatch) {
    browser = "Edge";
    version = edgeMatch[1];
  } else if (firefoxMatch) {
    browser = "Firefox";
    version = firefoxMatch[1];
  } else if (chromeMatch) {
    browser = "Chrome";
    version = chromeMatch[1];
  } else if (safariMatch) {
    browser = "Safari";
    version = safariMatch[1];
  }

  return { os, browser, browserVersion: version };
}

/* ══════════════════════════════════════════════
   WebGL
   ══════════════════════════════════════════════ */

export function getWebGLInfo(): { renderer: string; vendor: string } | null {
  try {
    const canvas = document.createElement("canvas");
    const gl = (
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    ) as WebGLRenderingContext | null;
    if (!gl) return null;

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    if (!debugInfo) return null;

    return {
      vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
      renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
    };
  } catch {
    return null;
  }
}

export function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!canvas.getContext("webgl2");
  } catch {
    return false;
  }
}

/* ══════════════════════════════════════════════
   New detection helpers
   ══════════════════════════════════════════════ */

export function detectTimezone(): TimezoneInfo {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = -new Date().getTimezoneOffset();
    return { timezone: tz || "Unknown", offsetMinutes: offset };
  } catch {
    return { timezone: "Unknown", offsetMinutes: 0 };
  }
}

export function detectLocale(): LocaleInfo {
  const primary = navigator.language || "en-US";
  const languages = navigator.languages
    ? Array.from(navigator.languages)
    : [primary];
  return { primary, languages };
}

export function detectTouch(): TouchInfo {
  return {
    supported:
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0,
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
  };
}

export function detectWebRTC(): WebRTCInfo {
  return {
    supported:
      typeof RTCPeerConnection !== "undefined" ||
      typeof (window as any).webkitRTCPeerConnection !== "undefined",
  };
}

export function detectPointer(): PointerInfo {
  if (typeof window === "undefined") {
    return { type: "none", hover: false };
  }
  const fine = window.matchMedia("(pointer: fine)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const hover = window.matchMedia("(hover: hover)").matches;

  return {
    type: fine ? "fine" : coarse ? "coarse" : "none",
    hover,
  };
}

export function detectDisplayCapability(): DisplayCapability {
  if (typeof window === "undefined") {
    return {
      colorGamut: "unknown",
      hdr: false,
      invertedColors: false,
      forcedColors: false,
    };
  }

  let colorGamut: DisplayCapability["colorGamut"] = "srgb";
  if (window.matchMedia("(color-gamut: rec2020)").matches) colorGamut = "rec2020";
  else if (window.matchMedia("(color-gamut: p3)").matches) colorGamut = "p3";

  return {
    colorGamut,
    hdr: window.matchMedia("(dynamic-range: high)").matches,
    invertedColors: window.matchMedia("(inverted-colors: inverted)").matches,
    forcedColors: window.matchMedia("(forced-colors: active)").matches,
  };
}

export function detectCapabilities(): CapabilityFlags {
  if (typeof window === "undefined") {
    return {
      cookiesEnabled: false,
      doNotTrack: null,
      pdfViewerEnabled: false,
      webDriver: false,
      serviceWorker: false,
      audioContext: false,
      webGL2: false,
      webGPU: false,
      bluetooth: false,
      usb: false,
      serial: false,
      geolocation: false,
      virtualKeyboard: false,
    };
  }

  return {
    cookiesEnabled: navigator.cookieEnabled,
    doNotTrack:
      (navigator as any).doNotTrack === "1" ||
      (navigator as any).doNotTrack === "yes"
        ? true
        : (navigator as any).doNotTrack === null
          ? null
          : false,
    pdfViewerEnabled:
      "pdfViewerEnabled" in navigator
        ? (navigator as any).pdfViewerEnabled
        : !(navigator as any).plugins ||
          !(navigator as any).plugins.namedItem("Chrome PDF Viewer"),
    webDriver: (navigator as any).webdriver === true,
    serviceWorker: "serviceWorker" in navigator,
    audioContext: !!(window.AudioContext || (window as any).webkitAudioContext),
    webGL2: hasWebGL2(),
    webGPU: !!(navigator as any).gpu,
    bluetooth: "bluetooth" in navigator,
    usb: "usb" in navigator,
    serial: "serial" in navigator,
    geolocation: "geolocation" in navigator,
    virtualKeyboard: "virtualKeyboard" in navigator,
  };
}

export function detectPlatform(): PlatformInfo {
  return {
    platform: (navigator as any).userAgentData?.platform || navigator.platform || "Unknown",
  };
}

/* ══════════════════════════════════════════════
   IP geolocation (fetched from ipinfo.io)
   ══════════════════════════════════════════════ */

export async function fetchIpInfo(): Promise<IpInfo> {
  try {
    const res = await fetch("https://ipinfo.io/json", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return {
      ip: data.ip ?? "Unknown",
      city: data.city ?? null,
      region: data.region ?? null,
      country: data.country ?? null,
      isp: data.org ?? null,
      org: data.org ?? null,
      timezone: data.timezone ?? null,
      loading: false,
      error: false,
    };
  } catch {
    return {
      ip: "Unavailable",
      city: null,
      region: null,
      country: null,
      isp: null,
      org: null,
      timezone: null,
      loading: false,
      error: true,
    };
  }
}

/* ══════════════════════════════════════════════
   Combined GPU info (graphics info + GPU render details)
   Uses a single WebGL context for both.
   ══════════════════════════════════════════════ */

export function getFullGraphicsInfo(): {
  graphics: GraphicsInfo;
  gpuRender: GpuRenderInfo;
} {
  let gl: WebGLRenderingContext | null = null;
  try {
    const canvas = document.createElement("canvas");
    gl = (canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
  } catch {
    gl = null;
  }

  const graphics = getWebGLInfoFromContext(gl);
  const gpuRender = getGpuRenderDetails(gl);
  return { graphics, gpuRender };
}

function getWebGLInfoFromContext(
  gl: WebGLRenderingContext | null
): GraphicsInfo {
  if (!gl) return { supported: false };

  const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
  if (!debugInfo) return { supported: false };

  return {
    supported: true,
    vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
    renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
  };
}

export function getGpuRenderDetails(
  gl: WebGLRenderingContext | null
): GpuRenderInfo {
  if (!gl) {
    return {
      maxTextureSize: "unknown",
      maxViewportWidth: "unknown",
      maxViewportHeight: "unknown",
      aliasedLineWidth: "unknown",
      shaderPrecision: "unknown",
      antialiasing: "unknown",
    };
  }

  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const maxView = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const aliased = gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE);

  // Shader precision
  let shaderPrec: string = "unknown";
  const prec = gl.getShaderPrecisionFormat(
    gl.FRAGMENT_SHADER,
    gl.HIGH_FLOAT
  );
  if (prec) {
    shaderPrec = `${prec.precision} bits`;
  }

  // Antialiasing sample count
  const samples = gl.getParameter(gl.SAMPLES);
  const aa = samples > 0 ? `${samples}x` : "Auto";

  return {
    maxTextureSize: maxTex ?? "unknown",
    maxViewportWidth: maxView?.[0] ?? "unknown",
    maxViewportHeight: maxView?.[1] ?? "unknown",
    aliasedLineWidth: aliased?.[1] ?? "unknown",
    shaderPrecision: shaderPrec,
    antialiasing: aa,
  };
}

/* ══════════════════════════════════════════════
   Fingerprinting
   ══════════════════════════════════════════════ */

/**
 * Simple djb2 hash → 8-char hex string.
 */
export function hashString(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/**
 * Canvas fingerprint: render text + shapes and hash the pixel data.
 * This differs per GPU/driver/browser — a classic fingerprinting vector.
 */
export function getCanvasFingerprint(): string | null {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    canvas.width = 256;
    canvas.height = 64;

    // Draw a unique pattern — small differences in rendering produce different hashes
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#069";
    ctx.font = '14px "Arial"';
    ctx.fillText("BrowserDetective🕵️CP2077", 10, 30);
    ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
    ctx.font = '18px "Times New Roman"';
    ctx.fillText("0123456789abcdef", 10, 55);

    // Circle for geometry rasterisation differences
    ctx.strokeStyle = "#ff003c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(220, 32, 15, 0, Math.PI * 2);
    ctx.stroke();

    const dataUrl = canvas.toDataURL();
    return hashString(dataUrl);
  } catch {
    return null;
  }
}

/**
 * Combined fingerprint hash — multiple signals blended into one short hex id.
 */
export function getCombinedFingerprint(signals: {
  canvasFingerprint: string | null;
  webglRenderer: string | null;
  screen: string;
  platform: string;
  timezone: string;
  language: string;
  cores: number | string;
  ram: number | string;
}): string {
  const raw = [
    signals.canvasFingerprint ?? "",
    signals.webglRenderer ?? "",
    signals.screen,
    signals.platform,
    signals.timezone,
    signals.language,
    String(signals.cores),
    String(signals.ram),
    String(navigator.hardwareConcurrency ?? ""),
  ].join("|");
  return hashString(raw);
}

/**
 * Run all fingerprint detections in one call.
 */
export function detectFingerprint(data: {
  webglRenderer: string | null;
  screen: string;
  platform: string;
  timezone: string;
  language: string;
  cores: number | string;
  ram: number | string;
}): FingerprintInfo {
  const canvasFingerprint = getCanvasFingerprint();
  const combinedHash = getCombinedFingerprint({
    ...data,
    canvasFingerprint,
  });

  return { canvasFingerprint, combinedHash };
}
