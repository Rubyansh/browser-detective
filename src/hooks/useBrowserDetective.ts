"use client";

import { useSyncExternalStore, useMemo, useState, useEffect } from "react";
import type {
  BatteryInfo,
  DetectiveData,
  DeviceInfo,
  GraphicsInfo,
  GpuRenderInfo,
  HardwareInfo,
  IpInfo,
  NetworkInfo,
  PreferencesInfo,
  ScreenInfo,
} from "@/lib/types";
import {
  calculateLeakScore,
  detectCapabilities,
  detectDisplayCapability,
  detectFingerprint,
  detectLocale,
  detectPlatform,
  detectPointer,
  detectTimezone,
  detectTouch,
  detectWebRTC,
  fetchIpInfo,
  getFullGraphicsInfo,
  parseUserAgent,
} from "@/lib/utils";

/* ──────────────────────────────────────────────
   Server snapshot values (used during static generation)
   ────────────────────────────────────────────── */

const SERVER_SNAPSHOTS = {
  mediaQuery: false,
  windowSize: { width: 0, height: 0, orientation: "unknown" as const },
  network: { effectiveType: "unknown" as const, downlink: 0, supported: false },
  battery: { level: 0, charging: false, supported: false },
};

/* ──────────────────────────────────────────────
   Reactive browser API stores (useSyncExternalStore)
   ────────────────────────────────────────────── */

function createMediaQueryStore(query: string) {
  if (typeof window === "undefined") {
    return {
      subscribe: (_cb: () => void) => () => {},
      getSnapshot: () => false,
      getServerSnapshot: () => false,
    };
  }

  const mql = window.matchMedia(query);

  return {
    subscribe: (cb: () => void) => {
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    getSnapshot: () => mql.matches,
    getServerSnapshot: () => false,
  };
}

function createWindowSizeStore() {
  if (typeof window === "undefined") {
    return {
      subscribe: (_cb: () => void) => () => {},
      getSnapshot: () => SERVER_SNAPSHOTS.windowSize,
      getServerSnapshot: () => SERVER_SNAPSHOTS.windowSize,
    };
  }

  let cached = { width: 0, height: 0, orientation: "unknown" };

  return {
    subscribe: (cb: () => void) => {
      window.addEventListener("resize", cb);
      window.addEventListener("orientationchange", cb);
      return () => {
        window.removeEventListener("resize", cb);
        window.removeEventListener("orientationchange", cb);
      };
    },
    getSnapshot: (): { width: number; height: number; orientation: string } => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const orientation =
        screen.orientation?.type ??
        (width > height ? "landscape" : "portrait");
      if (
        cached.width !== width ||
        cached.height !== height ||
        cached.orientation !== orientation
      ) {
        cached = { width, height, orientation };
      }
      return cached;
    },
    getServerSnapshot: (): { width: number; height: number; orientation: string } =>
      SERVER_SNAPSHOTS.windowSize,
  };
}

function createNetworkStore() {
  let cached: NetworkInfo = {
    effectiveType: "unknown",
    downlink: 0,
    supported: false,
  };

  return {
    subscribe: (cb: () => void) => {
      const conn = (navigator as any).connection;
      if (!conn) return () => {};
      conn.addEventListener("change", cb);
      return () => conn.removeEventListener("change", cb);
    },
    getSnapshot: (): NetworkInfo => {
      const conn = (navigator as any).connection;
      if (!conn) return cached;
      const effectiveType = conn.effectiveType ?? "unknown";
      const downlink = conn.downlink ?? 0;
      if (
        cached.effectiveType !== effectiveType ||
        cached.downlink !== downlink ||
        !cached.supported
      ) {
        cached = { effectiveType, downlink, supported: true };
      }
      return cached;
    },
    getServerSnapshot: (): NetworkInfo => SERVER_SNAPSHOTS.network,
  };
}

function createBatteryStore() {
  let batteryManager: any = null;
  let currentSnapshot: BatteryInfo = {
    level: 0,
    charging: false,
    supported: false,
  };

  return {
    subscribe: (cb: () => void) => {
      if (!("getBattery" in navigator)) {
        currentSnapshot = { level: 0, charging: false, supported: false };
        return () => {};
      }

      (navigator as any).getBattery().then((bat: any) => {
        batteryManager = bat;
        currentSnapshot = {
          level: Math.round(bat.level * 100),
          charging: bat.charging,
          supported: true,
        };
        cb();

        bat.addEventListener("levelchange", () => {
          currentSnapshot = {
            ...currentSnapshot,
            level: Math.round(bat.level * 100),
          };
          cb();
        });
        bat.addEventListener("chargingchange", () => {
          currentSnapshot = { ...currentSnapshot, charging: bat.charging };
          cb();
        });
      });

      return () => {
        if (batteryManager) {
          batteryManager.removeEventListener("levelchange", cb);
          batteryManager.removeEventListener("chargingchange", cb);
        }
      };
    },
    getSnapshot: () => currentSnapshot,
    getServerSnapshot: (): BatteryInfo => SERVER_SNAPSHOTS.battery,
  };
}

/* ──────────────────────────────────────────────
   Reactive hooks
   ────────────────────────────────────────────── */

function useIsDarkMode(): boolean {
  const store = useMemo(
    () => createMediaQueryStore("(prefers-color-scheme: dark)"),
    []
  );
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

function usePrefersReducedMotion(): boolean {
  const store = useMemo(
    () => createMediaQueryStore("(prefers-reduced-motion: reduce)"),
    []
  );
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

function useWindowSize(): { width: number; height: number; orientation: string } {
  const store = useMemo(() => createWindowSizeStore(), []);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

function useNetwork(): NetworkInfo {
  const store = useMemo(() => createNetworkStore(), []);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

function useBattery(): BatteryInfo {
  const store = useMemo(() => createBatteryStore(), []);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
}

/* ──────────────────────────────────────────────
   Static info — read once after hydration
   ────────────────────────────────────────────── */

function getDeviceInfo(): DeviceInfo {
  if (typeof window === "undefined") {
    return {
      os: "Unknown",
      browser: "Unknown",
      browserVersion: "",
      isMobile: false,
    };
  }

  const uaData = (navigator as any).userAgentData;
  if (uaData?.brands) {
    const platform = uaData.platform ?? "Unknown";
    const osMap: Record<string, string> = {
      Windows: "Windows",
      macOS: "macOS",
      Android: "Android",
      Linux: "Linux",
      "Chrome OS": "ChromeOS",
      iOS: "iOS",
    };
    const brand = uaData.brands.find(
      (b: any) => b.brand !== "Not=A?Brand" && b.brand !== "Chromium"
    );
    return {
      os: osMap[platform] ?? platform,
      browser: brand?.brand ?? "Chrome",
      browserVersion: brand?.version ?? "",
      isMobile: uaData.mobile ?? false,
    };
  }

  const { os, browser, browserVersion } = parseUserAgent(navigator.userAgent);
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
  return { os, browser, browserVersion, isMobile };
}

function getHardwareInfo(): HardwareInfo {
  if (typeof window === "undefined") {
    return { cores: "unknown", ram: "unknown" };
  }
  return {
    cores: navigator.hardwareConcurrency ?? "unknown",
    ram: (navigator as any).deviceMemory
      ? (navigator as any).deviceMemory
      : "unknown",
  };
}

function getScreenInfo(
  width: number,
  height: number,
  orientation: string
): ScreenInfo {
  if (typeof window === "undefined") {
    return { width: 0, height: 0, colorDepth: 0, orientation: "unknown" };
  }
  return {
    width,
    height,
    colorDepth: screen.colorDepth ?? 24,
    orientation,
  };
}

function getGraphicsInfo(): { graphics: GraphicsInfo; gpuRender: GpuRenderInfo } {
  if (typeof window === "undefined") {
    return {
      graphics: { supported: false },
      gpuRender: {
        maxTextureSize: "unknown",
        maxViewportWidth: "unknown",
        maxViewportHeight: "unknown",
        aliasedLineWidth: "unknown",
        shaderPrecision: "unknown",
        antialiasing: "unknown",
      },
    };
  }
  return getFullGraphicsInfo();
}

/* ──────────────────────────────────────────────
   Public hook
   ────────────────────────────────────────────── */

export function useBrowserDetective(): DetectiveData | null {
  const isDarkMode = useIsDarkMode();
  const prefersReducedMotion = usePrefersReducedMotion();
  const windowSize = useWindowSize();
  const network = useNetwork();
  const battery = useBattery();

  /* ── IP info (async — must be before early return for hook ordering) ── */
  const [ip, setIp] = useState<IpInfo>({
    ip: "Loading…",
    city: null,
    region: null,
    country: null,
    isp: null,
    org: null,
    timezone: null,
    loading: true,
    error: false,
  });

  useEffect(() => {
    fetchIpInfo().then(setIp);
  }, []);

  const isHydrated =
    windowSize.width > 0 || network.supported || battery.supported;

  if (!isHydrated) return null;

  const device = getDeviceInfo();
  const hardware = getHardwareInfo();
  const screen = getScreenInfo(
    windowSize.width,
    windowSize.height,
    windowSize.orientation
  );
  const { graphics, gpuRender } = getGraphicsInfo();

  const preferences: PreferencesInfo = {
    isDarkMode,
    prefersReducedMotion,
  };

  /* ── Static detections ── */
  const timezone = detectTimezone();
  const locale = detectLocale();
  const touch = detectTouch();
  const webrtc = detectWebRTC();
  const pointer = detectPointer();
  const displayCap = detectDisplayCapability();
  const capabilities = detectCapabilities();
  const platform = detectPlatform();

  /* ── Fingerprint ── */
  const fingerprint = detectFingerprint({
    webglRenderer: graphics.renderer ?? null,
    screen: `${screen.width}x${screen.height}`,
    platform: platform.platform,
    timezone: timezone.timezone,
    language: locale.primary,
    cores: hardware.cores,
    ram: hardware.ram,
  });

  const leakScore = calculateLeakScore({
    screen,
    graphics,
    webrtc,
    timezone,
    touch,
    battery,
    hardware,
    preferences,
    locale,
    capabilities,
    pointer,
    displayCap,
    platform,
    isMobile: device.isMobile,
  });

  return {
    device,
    battery,
    network,
    hardware,
    screen,
    graphics,
    gpuRender,
    preferences,
    timezone,
    locale,
    touch,
    webrtc,
    pointer,
    displayCap,
    capabilities,
    platform,
    fingerprint,
    ip,
    leakScore,
  };
}
