import { useState } from "react";
import { RefreshCw, Smartphone } from "lucide-react";
import DeviceEmulator from "./DeviceEmulator";
import type { Platform } from "./devices";
import apple from "./assets/apple-logo.png";
import android from "./assets/android.png";
import favicon from "./assets/favicon.png";

const LABEL: Record<Platform, string> = { ios: "iPhone", android: "Android" };
const LOGO: Record<Platform, string> = { ios: apple, android };

export default function App() {
  const [shown, setShown] = useState<Record<Platform, boolean>>({
    ios: true,
    android: true,
  });
  const [signal, setSignal] = useState(0);
  const list = (["ios", "android"] as Platform[]).filter((p) => shown[p]);

  return (
    <div className="flex h-full flex-col">
      <header className="z-40 flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#ddd7cf] bg-[#eeeae5]/90 px-2 py-1 backdrop-blur sm:flex-nowrap sm:px-4">
        <div className="flex items-center gap-2">
          <Smartphone size={20} className="shrink-0 text-[#3978ed]" />
          <span className="hidden text-sm font-bold text-neutral-800 sm:inline">
            Device Emulator
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          {(["ios", "android"] as Platform[]).map((p) => (
            <button
              key={p}
              onClick={() => setShown((s) => ({ ...s, [p]: !s[p] }))}
              aria-label={`${shown[p] ? "Hide" : "Show"} ${LABEL[p]}`}
              aria-pressed={shown[p]}
              className={`clay-raised ${
                p === "ios" ? "clay-platform-ios" : "clay-platform-android"
              } flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs sm:px-2.5 ${
                shown[p]
                  ? p === "ios"
                    ? "clay-active-ios text-[#873b56]"
                    : "clay-active-android text-[#245d47]"
                  : "text-neutral-700 opacity-70 hover:opacity-100"
              }`}
            >
              <img src={LOGO[p]} alt="" className="h-4 w-4 object-contain" />
              <span className="hidden sm:inline">{LABEL[p]}</span>
            </button>
          ))}
          <button
            onClick={() => setSignal((n) => n + 1)}
            aria-label="Refresh both devices"
            title="Refresh both"
            className="clay-raised flex h-8 items-center gap-1.5 rounded-lg px-2 sm:px-2.5 text-xs font-medium text-neutral-700"
          >
            <RefreshCw size={14} className="shrink-0" />
            <span className="hidden sm:inline">Refresh both</span>
          </button>
        </div>
      </header>
      <main className="workspace relative flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto md:overflow-x-hidden">
        {list.length === 0 && (
          <p className="m-auto text-sm text-neutral-500">
            Both devices are hidden. Use the toolbar to show one.
          </p>
        )}
        {list.map((p) => (
          <div
            key={p}
            className="h-full min-w-full flex-1 snap-center md:min-w-0"
          >
            <DeviceEmulator platform={p} refreshSignal={signal} />
          </div>
        ))}
        {shown.ios && shown.android && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
          >
            <img
              src={favicon}
              alt=""
              className="h-32 w-32 rounded-2xl object-cover drop-shadow-lg"
            />
          </div>
        )}
      </main>
    </div>
  );
}
