"use client";

import { useUILanguage } from "@/components/UILanguageProvider";
import { Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Settings,
  ChevronDown,
  RotateCcw,
} from "lucide-react";

import { nextAudioAction, type AudioPhase } from "@/lib/quran-audio";

interface AudioPlayerProps {
  practiceMode?: boolean;
  repetitions?: number;
  practicePause?: number;
  modeLabel?: string;
  translationAudioUrl?: string | null;
  onPhaseChange?: (phase: AudioPhase) => void;
  audioUrl: string | null;
  nextAudioUrl?: string | null;
  playbackRequest?: number;
  onNext?: () => void;
  onPrev?: () => void;
  onPlayRequest?: () => void;
  onPlayStateChange?: (playing: boolean) => void;
  onStop?: () => void;
  title: string;
  subtitle: string;
}

export default function AudioPlayer({
  modeLabel,
  practiceMode = false,
  repetitions = 1,
  practicePause = 0,
  audioUrl,
  nextAudioUrl = null,
  translationAudioUrl = null,
  onPhaseChange,
  playbackRequest = 0,
  onNext,
  onPrev,
  onPlayRequest,
  onPlayStateChange,
  onStop,
  title,
  subtitle,
}: AudioPlayerProps) {
  const { t } = useUILanguage();
  const [buffering, setBuffering] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const startedInEnded = useRef<string | null>(null);
  const handingOver = useRef(false);
  const previousAudioUrl = useRef(audioUrl);
  useEffect(() => {
    const audio = audioRef.current;
    return () => { audio?.pause(); };
  }, []);
  const [phase, setPhase] = useState<AudioPhase>("arabic");
  const phaseRef = useRef<AudioPhase>("arabic");
  const [segmentRequest, setSegmentRequest] = useState(0);
  const currentUrl = phase === "urdu" ? translationAudioUrl : audioUrl;
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const completed = useRef(0);
  const practiceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    completed.current = 0;
    setWaiting(false);
    return () => { if (practiceTimer.current) clearTimeout(practiceTimer.current); };
  }, [audioUrl, playbackRequest, repetitions, practicePause]);
  const [repeat, setRepeat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState("");

  const startAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    setBuffering(true);
    if (audio.error) audio.load();
    try {
      await audio.play();
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      handingOver.current = false;
      setBuffering(false);
      setError(
        t(
          "Audio could not start. Tap Retry audio.",
          "ऑडियो शुरू नहीं हुआ। ऑडियो फिर चलाएँ दबाएँ।",
          "آڈیو شروع نہیں ہوئی۔ آڈیو دوبارہ چلائیں دبائیں۔",
        ),
      );
    }
  };

  const changePhase = (next: AudioPhase) => {
    phaseRef.current = next;
    setPhase(next);
    onPhaseChange?.(next);
  };

  const replayAyah = () => {
    startedInEnded.current = null;
    audioRef.current?.pause();
    changePhase("arabic");
    setSegmentRequest((value) => value + 1);
  };

  useEffect(() => {
    // A new request for the same ayah is an intentional restart, not a handover.
    if (previousAudioUrl.current === audioUrl) startedInEnded.current = null;
    previousAudioUrl.current = audioUrl;
    phaseRef.current = "arabic";
    setPhase("arabic");
    setSegmentRequest((value) => value + 1);
    onPhaseChange?.("arabic");
  }, [audioUrl, translationAudioUrl, playbackRequest, onPhaseChange]);

  useEffect(() => {
    const audio = audioRef.current;
    let cancelled = false;
    // Ignore the previous phase while React applies the new ayah's phase.
    if (phaseRef.current !== phase) return;
    if (audio && currentUrl && phaseRef.current === phase && startedInEnded.current === currentUrl) {
      return;
    }
    setTime(0);
    setDuration(audio && Number.isFinite(audio.duration) ? audio.duration : 0);
    setPlaying(false);
    setBuffering(false);
    setError("");
    if (!audio) return;
    if (!currentUrl) {
      audio.removeAttribute("src");
      startedInEnded.current = null;
      return;
    }
    startedInEnded.current = null;
    if (audio.getAttribute("src") !== currentUrl) audio.src = currentUrl;
    audio.currentTime = 0;
    setBuffering(true);
    audio.play().catch((cause) => {
      if (cancelled || cause.name === "AbortError") return;
      setBuffering(false);
      setError(
        t(
          "Audio could not start. Tap Retry audio.",
          "ऑडियो शुरू नहीं हुआ। ऑडियो फिर चलाएँ दबाएँ।",
          "آڈیو شروع نہیں ہوئی۔ آڈیو دوبارہ چلائیں دبائیں۔",
        ),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [currentUrl, phase, segmentRequest, t]);

  // Start the next clip directly from the media event instead of waiting for
  // a React effect, which can be delayed while Android backgrounds the page.
  const startNextClip = (url: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    handingOver.current = true;
    startedInEnded.current = url;
    audio.src = url;
    void startAudio();
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.playbackRate = rate;
    }
  }, [volume, rate, currentUrl]);

  useEffect(() => {
    if (!buffering) return;
    const timer = setTimeout(() => {
      setError(
        t(
          "Audio is taking longer to load. Check your connection; playback can resume when it recovers.",
          "ऑडियो लोड होने में ज़्यादा समय लग रहा है। इंटरनेट ठीक होने पर तिलावत फिर चल सकती है।",
          "آڈیو لوڈ ہونے میں زیادہ وقت لگ رہا ہے۔ انٹرنیٹ بحال ہونے پر تلاوت دوبارہ چل سکتی ہے۔",
        ),
      );
    }, 20000);
    return () => clearTimeout(timer);
  }, [buffering, t]);

  const togglePlay = () => {
    if (practiceTimer.current) { clearTimeout(practiceTimer.current); practiceTimer.current = null; }
    if (waiting) { setWaiting(false); return; }
    if (!audioUrl) {
      onPlayRequest?.();
      return;
    }
    if (audioRef.current?.paused) void startAudio();
    else audioRef.current?.pause();
  };

  // Expose playback to Android/browser media controls while the page is backgrounded.
  // The browser and device still decide whether background playback is permitted.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    if (typeof MediaMetadata !== "undefined" && audioUrl) {
      session.metadata = new MediaMetadata({ title, artist: subtitle, album: "NurulQuran" });
    }
    const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
      ["play", () => { if (audioRef.current?.paused) void startAudio(); }],
      ["pause", () => audioRef.current?.pause()],
      ["previoustrack", onPrev || null],
      ["nexttrack", onNext || null],
    ];
    handlers.forEach(([action, handler]) => {
      try { session.setActionHandler(action, handler); } catch { /* Not all browsers support every action. */ }
    });
    return () => {
      handlers.forEach(([action]) => {
        try { session.setActionHandler(action, null); } catch { /* Unsupported action. */ }
      });
      session.metadata = null;
    };
  // Handlers must follow the current ayah and reader callbacks.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, title, subtitle, onNext, onPrev, t]);

  useEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = audioUrl ? (playing ? "playing" : "paused") : "none";
    }
  }, [audioUrl, playing]);

  useEffect(() => () => {
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none";
  }, []);

  return (
    <section
      aria-label={t("Quran recitation", "क़ुरआन तिलावत", "قرآن کی تلاوت")}
      className="fixed left-2 right-2 z-[90] sm:left-4 sm:right-4"
      style={{ bottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto max-w-5xl rounded-2xl border border-emerald-200/30 bg-[#0b332d] p-3 text-white shadow-xl sm:p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={
              (playing || waiting)
                ? t("Pause recitation", "तिलावत रोकें", "تلاوت روکیں")
                : t("Play recitation", "तिलावत चलाएँ", "تلاوت چلائیں")
            }
            className="flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#e8b94f] px-4 font-semibold text-[#0b332d] focus-visible:outline-white"
          >
            {(playing || waiting) ? (
              <Pause size={22} aria-hidden="true" />
            ) : (
              <Play size={22} aria-hidden="true" />
            )}
            {(playing || waiting)
              ? t("Pause", "रोकें", "وقفہ")
              : t("Play", "चलाएँ", "چلائیں")}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{title}</p>
            <p className="truncate text-xs text-emerald-100">{subtitle}</p>
            {modeLabel && (
              <p className="text-xs text-emerald-100">{modeLabel}</p>
            )}
            {waiting && <p role="status" className="text-sm text-amber-200">{t("Pause to practise · tap Pause to stop", "दोहराने का वक़्त · रोकने के लिए रोकें दबाएँ", "دہرانے کا وقفہ · روکنے کے لیے وقفہ دبائیں")}</p>}
            {audioUrl && (
              <p role="status" className="text-xs text-amber-200">
                {phase === "urdu"
                  ? t("Urdu translation", "उर्दू तर्जुमा", "اردو ترجمہ")
                  : t("Arabic tilawat", "अरबी तिलावत", "عربی تلاوت")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowSettings((value) => !value)}
            aria-label={t(
              "Recitation options",
              "तिलावत के विकल्प",
              "تلاوت کے اختیارات",
            )}
            aria-expanded={showSettings}
            aria-controls="recitation-options"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/30 hover:bg-white/10 focus-visible:outline-white"
          >
            {showSettings ? <ChevronDown size={22} /> : <Settings size={22} />}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={!audioUrl || !onPrev}
            aria-label={t("Previous ayah", "पिछली आयत", "پچھلی آیت")}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
          >
            <SkipBack size={18} />
            {t("Previous ayah", "पिछली आयत", "پچھلی آیت")}
          </button>
          <button
            type="button"
            onClick={replayAyah}
            disabled={!audioUrl}
            aria-label={t(
              "Replay ayah from Arabic",
              "आयत अरबी से फिर सुनें",
              "آیت عربی سے دوبارہ سنیں",
            )}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
          >
            <RotateCcw size={18} />{" "}
            {t("Replay ayah", "आयत फिर सुनें", "آیت دوبارہ سنیں")}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!audioUrl || !onNext}
            aria-label={t("Next ayah", "अगली आयत", "اگلی آیت")}
            className="flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
          >
            {t("Next ayah", "अगली आयत", "اگلی آیت")} <SkipForward size={18} />
          </button>
        </div>
        {buffering && (
          <p
            role="status"
            className="mt-2 flex items-center gap-2 text-sm text-amber-200"
          >
            <Loader2 size={16} className="animate-spin" />
            {t("Loading audio…", "ऑडियो लोड हो रहा है…", "آڈیو لوڈ ہو رہی ہے…")}
          </p>
        )}
        {error && (
          <div role="alert" className="mt-2 text-sm text-amber-200">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void startAudio()}
              className="mt-2 min-h-11 rounded-xl border border-amber-200 px-3 text-white"
            >
              {t("Retry audio", "ऑडियो फिर चलाएँ", "آڈیو دوبارہ چلائیں")}
            </button>
          </div>
        )}
        {showSettings && (
          <div
            id="recitation-options"
            className="mt-3 space-y-3 border-t border-white/20 pt-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs tabular-nums">{formatTime(time)}</span>
              <input
                type="range"
                aria-label={t(
                  "Recitation progress",
                  "तिलावत की प्रगति",
                  "تلاوت کی پیش رفت",
                )}
                min="0"
                max={duration || 1}
                step="0.1"
                value={Math.min(time, duration || 0)}
                disabled={!duration}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (audioRef.current) audioRef.current.currentTime = next;
                  setTime(next);
                }}
                className="min-h-11 min-w-0 flex-1 accent-[#e8b94f]"
              />
              <span className="text-xs tabular-nums">
                {formatTime(duration)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={!audioUrl || !onPrev}
                aria-label={t("Previous ayah", "पिछली आयत", "پچھلی آیت")}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
              >
                <SkipBack size={18} />{" "}
                {t("Previous ayah", "पिछली आयत", "پچھلی آیت")}
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!audioUrl || !onNext}
                aria-label={t(
                  "Next ayah in options",
                  "विकल्प में अगली आयत",
                  "اختیارات میں اگلی آیت",
                )}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
              >
                {t("Next", "अगली", "اگلی")} <SkipForward size={18} />
              </button>
              <button
                type="button"
                onClick={() => setRepeat((value) => !value)}
                aria-pressed={repeat}
                className={`min-h-11 rounded-xl border border-white/30 px-3 text-sm ${repeat ? "bg-emerald-700" : ""}`}
              >
                {t("Repeat ayah", "आयत दोहराएँ", "آیت دہرائیں")}{" "}
                {repeat ? t("on", "चालू", "فعال") : t("off", "बंद", "بند")}
              </button>
              <button
                type="button"
                disabled={!audioUrl}
                onClick={() => {
                  audioRef.current?.pause();
                  if (audioRef.current) audioRef.current.currentTime = 0;
                  onStop?.();
                  setShowSettings(false);
                }}
                className="min-h-11 rounded-xl border border-white/30 px-3 text-sm disabled:opacity-40"
              >
                {t("Stop recitation", "तिलावत बंद करें", "تلاوت بند کریں")}
              </button>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                {t("Speed", "गति", "رفتار")}
                <select
                  value={rate}
                  onChange={(event) => setRate(Number(event.target.value))}
                  className="min-h-11 rounded-xl bg-[#174c42] px-3 text-white"
                >
                  {[0.5, 1, 1.25, 1.5, 2].map((value) => (
                    <option key={value} value={value}>
                      {value}×
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                {t("Volume", "आवाज़", "آواز")}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(event) => setVolume(Number(event.target.value))}
                  className="min-h-11 w-24 accent-[#e8b94f]"
                />
              </label>
            </div>
          </div>
        )}
        <audio
          onWaiting={() => setBuffering(true)}
          onPlaying={() => { handingOver.current = false; setBuffering(false); setError(""); }}
          ref={audioRef}
          preload="none"
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) =>
            setDuration(
              Number.isFinite(event.currentTarget.duration)
                ? event.currentTarget.duration
                : 0,
            )
          }
          onPlay={() => {
            setPlaying(true);
            setError("");
            onPlayStateChange?.(true);
          }}
          onPause={() => {
            if (handingOver.current) return;
            setBuffering(false);
            setPlaying(false);
            onPlayStateChange?.(false);
          }}
          onError={() => {
            handingOver.current = false;
            setBuffering(false);
            setPlaying(false);
            onPlayStateChange?.(false);
            setError(
              t(
                "Audio is unavailable. Retry, or choose Arabic only. Playback stopped without skipping the translation.",
                "ऑडियो उपलब्ध नहीं है। फिर कोशिश करें या केवल अरबी चुनें। तर्जुमा छोड़े बिना प्लेबैक रोक दिया गया है।",
                "آڈیو دستیاب نہیں ہے۔ دوبارہ کوشش کریں یا صرف عربی منتخب کریں۔ ترجمہ چھوڑے بغیر پلے بیک روک دیا گیا ہے۔",
              ),
            );
          }}
          onEnded={() => {
            const pairFinished = phaseRef.current === "urdu" || !translationAudioUrl;
            if (pairFinished) completed.current += 1;
            const action = nextAudioAction(
              phaseRef.current,
              Boolean(translationAudioUrl),
              practiceMode ? completed.current < repetitions : repeat,
            );
            if (action === "urdu") {
              if (translationAudioUrl) startNextClip(translationAudioUrl);
              changePhase("urdu");
              setSegmentRequest((value) => value + 1);
            } else {
              const advance = () => {
                practiceTimer.current = null; setWaiting(false);
                if (action === "replay") replayAyah();
                else {
                  if (nextAudioUrl) startNextClip(nextAudioUrl);
                  onNext?.();
                }
              };
              if (practicePause > 0) {
                setWaiting(true);
                practiceTimer.current = setTimeout(advance, practicePause * 1000);
              } else advance();
            }
          }}
        />
      </div>
    </section>
  );
}

function formatTime(seconds: number) {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return `${Math.floor(safe / 60)}:${Math.floor(safe % 60)
    .toString()
    .padStart(2, "0")}`;
}
