import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  Battery,
  Check,
  ChevronDown,
  ChevronUp,
  Eraser,
  Globe,
  Play,
  RefreshCw,
  Signal,
  Wifi,
  WifiOff,
} from "lucide-react";
import { MODELS, type DeviceModel, type Platform } from "./devices";
import apple from "./assets/apple-logo.png";
import android from "./assets/android.png";

const DEVICE_LOGO: Record<Platform, string> = { ios: apple, android };

const read = (k: string, d: string) => {
  try {
    return localStorage.getItem(k) ?? d;
  } catch {
    return d;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage unavailable */
  }
};

const normalize = (v: string) => {
  const t = v.trim();
  if (!t) return "";
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `http://${t}`;
};

function Clock({ className }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(i);
  }, []);
  return (
    <span className={className}>
      {now.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        hour12: false,
      })}
    </span>
  );
}

interface DeviceSelectorProps {
  models: DeviceModel[];
  model: DeviceModel;
  platform: Platform;
  onChange: (modelId: string) => void;
}

function DeviceSelector({
  models,
  model,
  platform,
  onChange,
}: DeviceSelectorProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = `device-model-listbox-${platform}`;

  useEffect(() => {
    if (!open) return;

    const dismissOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismissOnOutsideClick);
    optionRefs.current[
      models.findIndex((item) => item.id === model.id)
    ]?.focus();
    return () =>
      document.removeEventListener("pointerdown", dismissOnOutsideClick);
  }, [model.id, models, open]);

  const chooseModel = (modelId: string) => {
    onChange(modelId);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const focusOption = (index: number) => {
    const nextIndex = Math.max(0, Math.min(models.length - 1, index));
    optionRefs.current[nextIndex]?.focus();
  };

  return (
    <div ref={rootRef} className="relative z-30 w-full max-w-[200px] min-w-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Choose device model, currently ${model.name}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setOpen(true);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className={`clay-raised ${
          platform === "ios" ? "clay-platform-ios" : "clay-platform-android"
        } flex w-full items-center gap-2 rounded-lg border-0 px-2 py-1.5 text-left transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3978ed]/40`}
      >
        <span className="clay-inset flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
          <img
            src={DEVICE_LOGO[platform]}
            alt=""
            className="h-4 w-4 object-contain"
          />
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-neutral-800">
          {model.name}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`shrink-0 text-neutral-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Device models"
          className="clay-panel absolute left-0 top-full mt-2 max-h-72 w-full overflow-y-auto rounded-xl p-1.5"
        >
          {models.map((item, index) => {
            const selected = item.id === model.id;
            return (
              <button
              
                key={item.id}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => chooseModel(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    focusOption(index + 1);
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    focusOption(index - 1);
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    focusOption(0);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    focusOption(models.length - 1);
                  } else if (event.key === "Escape") {
                    setOpen(false);
                    triggerRef.current?.focus();
                  } else if (event.key === "Tab") {
                    setOpen(false);
                  }
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition ${
                  selected
                    ? platform === "ios"
                      ? "clay-option-ios"
                      : "clay-option-android"
                    : "text-neutral-700 hover:bg-white/50"
                }`}
              >
                <span className="clay-inset flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
                  <img
                    src={DEVICE_LOGO[platform]}
                    alt=""
                    className="h-4 w-4 object-contain"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">
                    {item.name}
                  </span>
                  <span className="block text-[10px] text-neutral-400">
                    {item.w} × {item.h} pt
                  </span>
                </span>
                {selected && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface Props {
  platform: Platform;
  refreshSignal: number;
}

export default function DeviceEmulator({ platform, refreshSignal }: Props) {
  const models = MODELS[platform];
  const key = `emu:${platform}`;
  const [modelId, setModelId] = useState(() =>
    read(`${key}:model`, models[0].id),
  );
  const model = models.find((m) => m.id === modelId) ?? models[0];
  const [input, setInput] = useState(() => read(`${key}:url`, ""));
  const [url, setUrl] = useState(() => normalize(read(`${key}:url`, "")));
  const [nonce, setNonce] = useState(0);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(true);

  const load = () => {
    const u = normalize(input);
    setInput(u);
    setUrl(u);
    write(`${key}:url`, u);
    setNonce((n) => n + 1);
  };
  const refresh = () => {
    if (url) setNonce((n) => n + 1);
  };
  const clear = () => {
    setInput("");
    setUrl("");
    write(`${key}:url`, "");
    setLoading(false);
    setSlow(false);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") load();
  };

  useEffect(() => {
    if (refreshSignal > 0) refresh();
  }, [refreshSignal]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!url) return;
    setLoading(true);
    setSlow(false);
    const t = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(t);
  }, [url, nonce]);

  // Fit the fixed-size device into the available stage without distorting it
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const outerW = model.w + model.bezel * 2;
  const outerH = model.h + model.bezel * 2;
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () =>
      setScale(
        Math.min(
          1,
          (el.clientWidth - 24) / outerW,
          (el.clientHeight - 24) / outerH,
        ),
      );
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [outerW, outerH]);

  const ios = platform === "ios";
  const sr = model.radius - model.bezel;
  const frameStyle = ios
    ? {
        background:
          "linear-gradient(145deg,#8d9096,#3a3c40 35%,#6b6e74 70%,#34363a)",
        boxShadow:
          "0 40px 80px -20px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.35), inset 0 0 0 2px rgba(255,255,255,.18)",
      }
    : {
        background: "linear-gradient(145deg,#2c2e32,#121315 50%,#26282b)",
        boxShadow:
          "0 40px 80px -20px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.5), inset 0 0 0 1.5px rgba(255,255,255,.1)",
      };
  const controlsToggle = (
    <button
      type="button"
      onClick={() => setControlsOpen((isOpen) => !isOpen)}
      aria-label={`${controlsOpen ? "Hide" : "Show"} ${ios ? "iPhone" : "Android"} controls`}
      title={`${controlsOpen ? "Hide" : "Show"} controls`}
      className={`clay-raised ${
        ios ? "clay-platform-ios" : "clay-platform-android"
      } flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 text-neutral-600 transition hover:text-[#3978ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3978ed]/40`}
    >
      {controlsOpen ? (
        <ChevronDown size={14} aria-hidden="true" />
      ) : (
        <ChevronUp size={14} aria-hidden="true" />
      )}
    </button>
  );

  return (
    <section className="flex h-full min-h-0 w-full flex-col">
      <div className="mx-auto flex w-full max-w-[640px] flex-col gap-2 px-3 pt-3">
        {controlsOpen ? (
          <div
            className={`clay-panel ${
              ios ? "clay-panel-ios" : "clay-panel-android"
            } rounded-xl px-2 py-1.5 sm:px-3`}
          >
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <div
                className={`clay-inset ${
                  ios ? "clay-field-ios" : "clay-field-android"
                } flex min-w-[120px] flex-1 items-center gap-2 rounded-lg px-2.5 focus-within:ring-2 focus-within:ring-[#3978ed]/30`}
              >
                <Globe size={15} className="shrink-0 text-neutral-400" />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  spellCheck={false}
                  aria-label={`${ios ? "iPhone" : "Android"} URL`}
                  placeholder={
                    ios ? "http://localhost:8081" : "http://192.168.1.10:8081"
                  }
                  className="h-9 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-500"
                />
                {input && (
                  <button
                    onClick={clear}
                    title="Clear URL"
                    className="text-neutral-400 hover:text-neutral-700"
                  >
                    <Eraser size={15} />
                  </button>
                )}
              </div>
              <button
                onClick={load}
                className={`clay-primary ${
                  ios ? "clay-primary-ios" : "clay-primary-android"
                } flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-white`}
              >
                <Play size={14} />
                Load
              </button>
              <button
                onClick={refresh}
                disabled={!url}
                title="Refresh"
                className="clay-raised flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-0 text-neutral-600 disabled:opacity-40"
              >
                <RefreshCw size={15} />
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
              <div className="flex min-w-0 items-center gap-2">
                <DeviceSelector
                  models={models}
                  model={model}
                  platform={platform}
                  onChange={(modelId) => {
                    setModelId(modelId);
                    write(`${key}:model`, modelId);
                  }}
                />
                {controlsToggle}
              </div>
              <span>
                {model.w} × {model.h} pt · {Math.round(scale * 100)}%
              </span>
            </div>
          </div>
        ) : (
          <div className="flex">{controlsToggle}</div>
        )}
      </div>

      <div
        ref={stage}
        className="flex min-h-0 flex-1 items-center justify-center overflow-hidden"
      >
        <div
          style={{ width: outerW * scale, height: outerH * scale }}
          className="relative shrink-0"
        >
          <div
            style={{
              width: outerW,
              height: outerH,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              borderRadius: model.radius,
              padding: model.bezel,
              ...frameStyle,
            }}
            className="absolute left-0 top-0"
          >
            {/* hardware buttons */}
            <i className="absolute -left-[3px] top-[18%] h-8 w-[3px] rounded-l bg-neutral-600" />
            <i className="absolute -left-[3px] top-[26%] h-14 w-[3px] rounded-l bg-neutral-600" />
            <i className="absolute -right-[3px] top-[28%] h-20 w-[3px] rounded-r bg-neutral-600" />
            <div
              className="relative flex h-full w-full flex-col overflow-hidden bg-black"
              style={{ borderRadius: sr, boxShadow: "0 0 0 3px #000" }}
            >
              {/* status bar */}
              <div
                className={`relative z-10 flex shrink-0 items-center justify-between bg-white text-black ${ios ? "h-[54px] px-9 pt-1" : "h-9 px-6"}`}
              >
                <Clock
                  className={
                    ios
                      ? "text-[17px] font-semibold"
                      : "text-[14px] font-medium"
                  }
                />
                <div className="flex items-center gap-1.5">
                  <Signal size={ios ? 16 : 14} />
                  <Wifi size={ios ? 16 : 14} />
                  <Battery size={ios ? 22 : 18} />
                </div>
              </div>
              {ios ? (
                <div className="absolute left-1/2 top-[11px] z-20 h-[34px] w-[122px] -translate-x-1/2 rounded-full bg-black" />
              ) : (
                <div className="absolute left-1/2 top-[10px] z-20 h-[14px] w-[14px] -translate-x-1/2 rounded-full bg-black ring-2 ring-neutral-800" />
              )}

              {/* screen */}
              <div className="relative min-h-0 flex-1 bg-white">
                {url ? (
                  <iframe
                    key={`${url}-${nonce}`}
                    src={url}
                    title={`${platform} preview`}
                    onLoad={() => {
                      setLoading(false);
                      setSlow(false);
                    }}
                    className="h-full w-full border-0 bg-white"
                    allow="clipboard-read; clipboard-write; fullscreen"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 px-10 text-center text-neutral-500">
                    <Globe size={30} strokeWidth={1.5} />
                    <p className="text-[15px] font-medium text-neutral-800">
                      No app loaded
                    </p>
                    <p className="text-[13px]">
                      Enter the address of your running app above and press
                      Load.
                    </p>
                  </div>
                )}
                {url && loading && !slow && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/85">
                    <RefreshCw
                      size={22}
                      className="animate-spin text-neutral-500"
                    />
                  </div>
                )}
                {url && loading && slow && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white px-8 text-center">
                    <WifiOff
                      size={28}
                      strokeWidth={1.5}
                      className="text-neutral-500"
                    />
                    <p className="text-[15px] font-medium text-neutral-800">
                      Can’t reach {url}
                    </p>
                    <p className="text-[13px] text-neutral-500">
                      Check that the dev server is running and that the app
                      allows embedding (no X-Frame-Options or frame-ancestors
                      block).
                    </p>
                    <button
                      onClick={refresh}
                      className="mt-2 rounded-lg bg-neutral-900 px-3 py-1.5 text-[13px] font-medium text-white"
                    >
                      Try again
                    </button>
                  </div>
                )}
              </div>

              {/* home indicator / nav */}
              <div
                className={`flex shrink-0 items-center justify-center bg-white ${ios ? "h-[26px]" : "h-6"}`}
              >
                <div
                  className={`rounded-full bg-black ${ios ? "h-[5px] w-[140px]" : "h-[4px] w-[100px] opacity-80"}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
