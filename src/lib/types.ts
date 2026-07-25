/* ──────────── Core data categories ──────────── */

export interface DeviceInfo {
  os: string;
  browser: string;
  browserVersion: string;
  isMobile: boolean;
}

export interface BatteryInfo {
  level: number; // 0–100
  charging: boolean;
  supported: boolean;
}

export interface NetworkInfo {
  effectiveType: string; // "slow-2g" | "2g" | "3g" | "4g" | "unknown"
  downlink: number; // Mbps
  supported: boolean;
}

export interface HardwareInfo {
  cores: number | "unknown";
  ram: number | "unknown"; // GB
}

export interface ScreenInfo {
  width: number;
  height: number;
  colorDepth: number;
  orientation: string;
}

export interface GraphicsInfo {
  supported: boolean;
  renderer?: string;
  vendor?: string;
}

/** Extended GPU render details (WebGL caps). */
export interface GpuRenderInfo {
  maxTextureSize: number | "unknown";
  maxViewportWidth: number | "unknown";
  maxViewportHeight: number | "unknown";
  aliasedLineWidth: number | "unknown";
  shaderPrecision: string | "unknown";
  antialiasing: string | "unknown";
}

/** Canvas and combined fingerprint hashes. */
export interface FingerprintInfo {
  canvasFingerprint: string | null;   // hash from canvas rendering
  combinedHash: string | null;        // hash of combined browser signals
}

export interface PreferencesInfo {
  isDarkMode: boolean;
  prefersReducedMotion: boolean;
}

/* ──────────── New data categories ──────────── */

export interface TimezoneInfo {
  timezone: string;
  offsetMinutes: number;
}

export interface LocaleInfo {
  primary: string;
  languages: string[];
}

export interface TouchInfo {
  supported: boolean;
  maxTouchPoints: number;
}

export interface WebRTCInfo {
  supported: boolean;
}

export interface PointerInfo {
  type: "fine" | "coarse" | "none";
  hover: boolean;
}

export interface DisplayCapability {
  colorGamut: "srgb" | "p3" | "rec2020" | "unknown";
  hdr: boolean;
  invertedColors: boolean;
  forcedColors: boolean;
}

export interface CapabilityFlags {
  cookiesEnabled: boolean;
  doNotTrack: boolean | null;
  pdfViewerEnabled: boolean;
  webDriver: boolean;
  serviceWorker: boolean;
  audioContext: boolean;
  webGL2: boolean;
  webGPU: boolean;
  bluetooth: boolean;
  usb: boolean;
  serial: boolean;
  geolocation: boolean;
  virtualKeyboard: boolean;
}

export interface PlatformInfo {
  platform: string;
}

export interface IpInfo {
  ip: string;
  city: string | null;
  region: string | null;
  country: string | null;
  isp: string | null;
  org: string | null;
  timezone: string | null;
  loading: boolean;
  error: boolean;
}

/* ──────────── Root data type ──────────── */

export interface DetectiveData {
  device: DeviceInfo;
  battery: BatteryInfo;
  network: NetworkInfo;
  hardware: HardwareInfo;
  screen: ScreenInfo;
  graphics: GraphicsInfo;
  preferences: PreferencesInfo;
  timezone: TimezoneInfo;
  locale: LocaleInfo;
  touch: TouchInfo;
  webrtc: WebRTCInfo;
  pointer: PointerInfo;
  displayCap: DisplayCapability;
  capabilities: CapabilityFlags;
  platform: PlatformInfo;
  gpuRender: GpuRenderInfo;
  fingerprint: FingerprintInfo;
  ip: IpInfo;
  leakScore: number;
}
