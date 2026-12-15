"use client";

import type { FormatId } from "@/lib/formats";
import type { Settings } from "@/lib/settings";
import styles from "./Presets.module.css";

interface Preset {
  id: string;
  label: string;
  hint: string;
  format: FormatId;
  patch: Partial<Settings> & { targetSizeMB: number | null };
}

const sized = (preset: Settings["size"]["preset"]): Settings["size"] => ({
  preset,
  width: 1280,
  height: 720,
  lockAspect: true,
});

export const PRESETS: readonly Preset[] = [
  {
    id: "discord",
    label: "Discord",
    hint: "Under 8 MB · safe for free uploads",
    format: "mp4",
    patch: { targetSizeMB: 8, size: sized("720"), fps: 30, audio: "stereo", audioBitrate: 96, speed: "balanced" },
  },
  {
    id: "email",
    label: "Email",
    hint: "Under 25 MB · Gmail attachment limit",
    format: "mp4",
    patch: { targetSizeMB: 25, size: sized("1080"), fps: 30, audio: "stereo", audioBitrate: 128, speed: "balanced" },
  },
  {
    id: "discord-nitro",
    label: "Discord Nitro Basic",
    hint: "Under 50 MB",
    format: "mp4",
    patch: { targetSizeMB: 50, size: sized("1080"), fps: null, audio: "stereo", audioBitrate: 128, speed: "balanced" },
  },
  {
    id: "plane",
    label: "Movies for the plane",
    hint: "WebM · 720p · 24 fps · near-original quality",
    format: "webm",
    patch: { targetSizeMB: null, quality: 75, size: sized("720"), fps: 24, audio: "stereo", audioBitrate: 128, speed: "balanced" },
  },
];

/** A preset is active when the format and every setting it changes still match. */
function matches(p: Preset, settings: Settings, formatId: FormatId): boolean {
  if (p.format !== formatId) return false;
  return Object.entries(p.patch).every(
    ([k, v]) => JSON.stringify(settings[k as keyof Settings]) === JSON.stringify(v),
  );
}

interface PresetsProps {
  settings: Settings;
  formatId: FormatId;
  hasDuration: boolean;
  locked: boolean;
  onApply: (preset: Preset) => void;
  onClear: () => void;
}

export function Presets({ settings, formatId, hasDuration, locked, onApply, onClear }: PresetsProps) {
  const active = PRESETS.find((p) => matches(p, settings, formatId));
  return (
    <section className={styles.card} aria-labelledby="presets-title" inert={locked}>
      <div className={styles.head}>
        <h2 id="presets-title" className={styles.title}>
          Presets
        </h2>
        {settings.targetSizeMB !== null && (
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear size target ({settings.targetSizeMB} MB)
          </button>
        )}
      </div>
      <div className={styles.list}>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.preset}
            aria-pressed={active?.id === p.id}
            onClick={() => onApply(p)}
          >
            <span className={styles.label}>{p.label}</span>
            <span className={styles.hint}>{p.hint}</span>
          </button>
        ))}
      </div>
      {settings.targetSizeMB !== null && !hasDuration && (
        <p className={styles.note}>The size target needs the clip length. Choose a file to use it.</p>
      )}
    </section>
  );
}
