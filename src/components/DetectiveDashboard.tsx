"use client";

import { useBrowserDetective } from "@/hooks/useBrowserDetective";
import DataCard from "./DataCard";
import ThreatMeter from "./ThreatMeter";
import ErrorBoundary from "./ErrorBoundary";
import {
  Monitor,
  Battery,
  Wifi,
  Cpu,
  Smartphone,
  Palette,
  Eye,
  HardDrive,
  Globe,
  Languages,
  Hand,
  Radio,
  MousePointer2,
  MonitorCheck,
  CpuIcon,
  Fingerprint,
  Scan,
} from "lucide-react";

export default function DetectiveDashboard() {
  const data = useBrowserDetective();

  return (
    <ErrorBoundary>
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="mb-8">
          <h1 className="font-mono text-2xl font-bold tracking-tight text-[#e2e8f0]">
            Device Diagnostics
          </h1>
          <p className="font-mono text-xs text-white/40 mt-1">
            Click any card for details and privacy tips
          </p>
        </header>

        {/* Loading */}
        {!data && (
          <div className="border border-[#2a2a2a] bg-[#111] px-4 py-6">
            <p className="font-mono text-sm text-white/50">Gathering browser data…</p>
            <div className="mt-3 h-2 bg-[#1a1a1a] w-full max-w-xs">
              <div className="h-full w-1/3 bg-[#f97316] animate-pulse" />
            </div>
          </div>
        )}

        {/* Dashboard */}
        {data && (
          <div className="space-y-6">
            {/* ── Row 1: System ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="os" label="OS" value={data.device.os} icon={<Monitor size={14} />} />
              <DataCard infoKey="browser" label="Browser" value={`${data.device.browser}${data.device.browserVersion ? ` v${data.device.browserVersion}` : ""}`} />
              <DataCard infoKey="platform" label="Platform" value={data.platform.platform} />
              <DataCard infoKey="formFactor" label="Form Factor" value={data.device.isMobile ? "Mobile" : "Desktop"} />
            </div>

            {/* ── Row 2: Hardware ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="cores" label="CPU Cores" value={data.hardware.cores} icon={<Cpu size={14} />} />
              <DataCard infoKey="ram" label="RAM" value={data.hardware.ram !== "unknown" ? `${data.hardware.ram} GB` : "Not reported"} />
              <DataCard infoKey="gpu" label="GPU" value={
                data.graphics.supported
                  ? data.graphics.renderer
                    ? data.graphics.renderer.length > 40
                      ? data.graphics.renderer.slice(0, 40) + "…"
                      : data.graphics.renderer
                    : "WebGL active"
                  : "Unavailable"
              } />
              <DataCard infoKey="battery" label="Battery" value={
                data.battery.supported
                  ? `${data.battery.level}%${data.battery.charging ? " ⚡" : ""}`
                  : "Not reported"
              } icon={<Battery size={14} />} />
            </div>

            {/* ── Row 3: GPU details ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="gpuTextures" label="GPU Textures" value={`Max ${data.gpuRender.maxTextureSize}px`} icon={<Scan size={14} />} />
              <DataCard infoKey="gpuTextures" label="GPU Viewport" value={`${data.gpuRender.maxViewportWidth}×${data.gpuRender.maxViewportHeight}`} />
              <DataCard infoKey="gpuShaders" label="Shader Precision" value={data.gpuRender.shaderPrecision} icon={<CpuIcon size={14} />} />
              <DataCard infoKey="gpuShaders" label="Anti‑Aliasing" value={data.gpuRender.antialiasing} />
            </div>

            {/* ── Row 4: Display ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="resolution" label="Resolution" value={`${data.screen.width}×${data.screen.height}`} icon={<Smartphone size={14} />} />
              <DataCard infoKey="orientation" label="Orientation" value={data.screen.orientation} />
              <DataCard infoKey="color" label="Color" value={`${data.screen.colorDepth}-bit · ${data.displayCap.colorGamut === "p3" ? "P3" : data.displayCap.colorGamut === "rec2020" ? "Rec.2020" : "sRGB"}${data.displayCap.hdr ? " HDR" : ""}`} />
              <DataCard infoKey="invertedColors" label="Inverted" value={data.displayCap.invertedColors ? "Yes" : "No"} />
            </div>

            {/* ── Row 5: Input + preferences ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="touch" label="Touch" value={data.touch.supported ? `${data.touch.maxTouchPoints} pts` : "No"} icon={<Hand size={14} />} />
              <DataCard infoKey="pointer" label="Pointer" value={`${data.pointer.type}${data.pointer.hover ? " hover" : ""}`} icon={<MousePointer2 size={14} />} />
              <DataCard infoKey="darkMode" label="Dark Mode" value={data.preferences.isDarkMode ? "Yes" : "No"} icon={<Palette size={14} />} />
              <DataCard infoKey="reducedMotion" label="Reduced Motion" value={data.preferences.prefersReducedMotion ? "Yes" : "No"} icon={<Eye size={14} />} />
            </div>

            {/* ── Row 6: Network + location ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="connection" label="Connection" value={
                data.network.supported
                  ? `${data.network.effectiveType.toUpperCase()} ${data.network.downlink} Mbps`
                  : "Not reported"
              } icon={<Wifi size={14} />} />
              <DataCard infoKey="webrtc" label="WebRTC" value={data.webrtc.supported ? "Available" : "Blocked"} icon={<Radio size={14} />} />
              <DataCard infoKey="ip" label="Public IP" value={
                data.ip.loading ? "Resolving…" : data.ip.error ? "Unavailable" : data.ip.ip
              } icon={<Globe size={14} />} />
              <DataCard infoKey="isp" label="ISP" value={
                data.ip.loading ? "…" : data.ip.org ?? "Not reported"
              } />
            </div>

            {/* ── Row 7: Network details ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="location" label="Location" value={
                data.ip.loading ? "…" : [data.ip.city, data.ip.region, data.ip.country].filter(Boolean).join(", ") || "Not reported"
              } />
              <DataCard infoKey="timezone" label="Timezone" value={`${data.timezone.timezone} (UTC${data.timezone.offsetMinutes >= 0 ? "+" : ""}${data.timezone.offsetMinutes / 60})`} />
              <DataCard infoKey="language" label="Language" value={data.locale.primary} icon={<Languages size={14} />} />
              <DataCard infoKey="languages" label="Languages" value={data.locale.languages.length > 1 ? `${data.locale.languages.length} accepted` : "1 accepted"} />
            </div>

            {/* ── Row 8: Privacy flags ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <DataCard infoKey="cookies" label="Cookies" value={data.capabilities.cookiesEnabled ? "Enabled" : "Disabled"} />
              <DataCard infoKey="dnt" label="Do Not Track" value={
                data.capabilities.doNotTrack === true ? "Enabled" : data.capabilities.doNotTrack === null ? "Unspecified" : "Disabled"
              } />
              <DataCard infoKey="webdriver" label="WebDriver" value={data.capabilities.webDriver ? "Active" : "Not detected"} />
              <DataCard infoKey="capabilities" label="APIs Available" value={
                Object.entries(data.capabilities).filter(([, v]) => v === true).length + " / " + Object.keys(data.capabilities).length
              } icon={<HardDrive size={14} />} />
            </div>

            {/* ── Capability badges ── */}
            <div className="border border-[#2a2a2a] bg-[#111] px-4 py-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#f97316] block mb-2">
                API Availability
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ["PDF", data.capabilities.pdfViewerEnabled],
                  ["SW", data.capabilities.serviceWorker],
                  ["Audio", data.capabilities.audioContext],
                  ["WebGL2", data.capabilities.webGL2],
                  ["WebGPU", data.capabilities.webGPU],
                  ["BT", data.capabilities.bluetooth],
                  ["USB", data.capabilities.usb],
                  ["Serial", data.capabilities.serial],
                  ["Geo", data.capabilities.geolocation],
                  ["VKeyboard", data.capabilities.virtualKeyboard],
                ].map(([label, active]) => (
                  <span
                    key={label as string}
                    className={`font-mono text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border ${
                      active
                        ? "border-[#f97316] text-[#f97316]"
                        : "border-[#2a2a2a] text-white/20"
                    }`}
                  >
                    {label as string}
                  </span>
                ))}
              </div>
            </div>

            {/* ── Fingerprint section ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DataCard infoKey="canvasFingerprint" label="Canvas FP" value={data.fingerprint.canvasFingerprint ?? "Unavailable"} icon={<Fingerprint size={14} />} />
              <DataCard infoKey="combinedHash" label="Combined FP" value={data.fingerprint.combinedHash ?? "Unavailable"} />
            </div>

            {/* ── Fingerprint uniqueness meter ── */}
            <ThreatMeter score={data.leakScore} infoKey="uniqueness" />

            {/* ── Footer ── */}
            <footer className="pt-4 border-t border-[#2a2a2a] space-y-1">
              <p className="font-mono text-[11px] text-white/30">
                All data collected client-side. Nothing is sent to any server.
              </p>
              <p className="font-mono text-[11px] text-white/20">
                Made by{" "}
                <a
                  href="https://rubyansh.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#f97316] hover:underline"
                >
                  Rubyansh
                </a>
              </p>
            </footer>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
