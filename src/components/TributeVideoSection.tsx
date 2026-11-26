import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Film, Maximize2, Pause, Play, RotateCcw, Square } from "lucide-react";
import { VIDEO_CHAPTERS } from "../data/familyData";
import { motherSong } from "../audio/motherSongEngine";

const TOTAL_DURATION = 48; // seconds

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
}

function createPetals(count: number): Petal[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 1280,
    y: Math.random() * 720,
    vx: -18 - Math.random() * 24,
    vy: 24 + Math.random() * 34,
    size: 5 + Math.random() * 8,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 1.6,
    alpha: 0.35 + Math.random() * 0.45,
  }));
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function TributeVideoSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const petalsRef = useRef<Petal[]>(createPetals(34));

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);

  const isPlayingRef = useRef(false);
  const timeRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const exportAbortRef = useRef(false);

  // Preload generated images cleanly
  useEffect(() => {
    const urls = Array.from(new Set(VIDEO_CHAPTERS.map((c) => c.imageUrl)));
    urls.forEach((url) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      imagesRef.current[url] = img;
    });
  }, []);

  const drawFrame = useCallback((t: number, dt: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const chapter =
      VIDEO_CHAPTERS.find((c) => t >= c.startSec && t < c.endSec) ||
      VIDEO_CHAPTERS[VIDEO_CHAPTERS.length - 1];

    const chapterDur = chapter.endSec - chapter.startSec;
    const localProgress = Math.max(0, Math.min(1, (t - chapter.startSec) / chapterDur));

    // Smooth fade in/out within chapter
    const fadeIn = Math.min(1, localProgress / 0.14);
    const fadeOut = Math.min(1, (1 - localProgress) / 0.12);
    const chapterAlpha = Math.min(fadeIn, fadeOut);

    // Background fill
    ctx.fillStyle = "#110D13";
    ctx.fillRect(0, 0, w, h);

    // Draw Image with gentle Ken Burns zoom & pan
    const img = imagesRef.current[chapter.imageUrl];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      const zoom = 1.04 + localProgress * 0.1;
      const panX = (chapter.id % 2 === 0 ? 1 : -1) * (localProgress - 0.5) * 32;
      const panY = (localProgress - 0.5) * -18;

      const imgAspect = img.naturalWidth / img.naturalHeight;
      const canvasAspect = w / h;
      let drawW = w;
      let drawH = h;
      if (imgAspect > canvasAspect) {
        drawH = h;
        drawW = h * imgAspect;
      } else {
        drawW = w;
        drawH = w / imgAspect;
      }

      ctx.globalAlpha = 0.28 + chapterAlpha * 0.72;
      ctx.translate(w / 2 + panX, h / 2 + panY);
      ctx.scale(zoom, zoom);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    // Cinematic warm vignette & contrast scrim
    const scrim = ctx.createLinearGradient(0, 0, 0, h);
    scrim.addColorStop(0, "rgba(14, 10, 16, 0.58)");
    scrim.addColorStop(0.45, "rgba(14, 10, 16, 0.28)");
    scrim.addColorStop(1, "rgba(14, 10, 16, 0.88)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);

    // Drifting golden petals / sparkles
    for (const p of petalsRef.current) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * (w + 160);
      }
      if (p.x < -20) {
        p.x = w + 20;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = "#F4D078";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ornamental inner border frame
    ctx.save();
    ctx.strokeStyle = "rgba(217, 176, 97, 0.36)";
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, w - 68, h - 68);
    ctx.restore();

    // Top-right film timecode & mother nameplate
    ctx.save();
    ctx.fillStyle = "rgba(245, 226, 180, 0.85)";
    ctx.font = "500 18px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText("XAMIDAXON · 26.11.1984", w - 60, 74);

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(245, 226, 180, 0.78)";
    ctx.fillText(`0${chapter.id} / 0${VIDEO_CHAPTERS.length}`, 60, 74);
    ctx.restore();

    // Chapter Typography Block (bottom-centered editorial layout)
    ctx.save();
    ctx.globalAlpha = chapterAlpha;
    ctx.textAlign = "center";

    // Kicker
    ctx.fillStyle = "#E6C479";
    ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(chapter.kicker.toUpperCase(), w / 2, h - 224);

    // Main Title
    ctx.fillStyle = "#FAF8F5";
    ctx.font = "700 54px 'Cormorant Garamond', Georgia, serif";
    const titleLines = wrapLines(ctx, chapter.title, w - 180);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, h - 160 + idx * 58);
    });

    // Subtitle
    const titleOffset = (titleLines.length - 1) * 58;
    ctx.fillStyle = "rgba(245, 240, 232, 0.9)";
    ctx.font = "400 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(chapter.subtitle, w / 2, h - 110 + titleOffset * 0.45);

    // Family Names Line
    ctx.fillStyle = "#F0CE82";
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(chapter.names, w / 2, h - 64);

    ctx.restore();
  }, []);

  // Animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      if (isPlayingRef.current) {
        timeRef.current += dt;
        if (timeRef.current >= TOTAL_DURATION) {
          timeRef.current = 0;
        }
        setCurrentTime(timeRef.current);
      }

      drawFrame(timeRef.current, isPlayingRef.current ? dt : 0.012);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame]);

  const togglePlay = async () => {
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    setIsPlaying(next);
    if (next) {
      await motherSong.start();
    }
  };

  const seekTo = (sec: number) => {
    timeRef.current = Math.max(0, Math.min(TOTAL_DURATION, sec));
    setCurrentTime(timeRef.current);
    drawFrame(timeRef.current, 0);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting) return;

    setExportError(null);
    if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setExportError("Brauzeringiz videoni yozib olishni qo'llab-quvvatlamaydi.");
      return;
    }

    exportAbortRef.current = false;
    setIsExporting(true);
    setExportProgress(0);

    // Reset to start and turn on music
    timeRef.current = 0;
    setCurrentTime(0);
    isPlayingRef.current = true;
    setIsPlaying(true);
    await motherSong.start();

    try {
      const videoStream = canvas.captureStream(30);
      const audioStream = motherSong.getAudioStream();
      const tracks = [...videoStream.getVideoTracks()];
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combinedStream = new MediaStream(tracks);

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "";

      const recorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 4_000_000 })
        : new MediaRecorder(combinedStream);

      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        if (!exportAbortRef.current && chunks.length > 0) {
          const blob = new Blob(chunks, { type: mimeType || "video/webm" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "Xamidaxon-Tugilgan-Kun-Videosi.webm";
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        }
        setIsExporting(false);
        setExportProgress(0);
      };

      recorder.start(250);

      const startedAt = performance.now();
      const checkTimer = window.setInterval(() => {
        if (exportAbortRef.current) {
          clearInterval(checkTimer);
          if (recorder.state !== "inactive") recorder.stop();
          return;
        }
        const elapsed = (performance.now() - startedAt) / 1000;
        const pct = Math.min(100, Math.round((elapsed / TOTAL_DURATION) * 100));
        setExportProgress(pct);

        if (elapsed >= TOTAL_DURATION) {
          clearInterval(checkTimer);
          if (recorder.state !== "inactive") recorder.stop();
        }
      }, 200);
    } catch (err) {
      setIsExporting(false);
      setExportError(
        err instanceof Error ? err.message : "Videoni saqlashda xatolik yuz berdi."
      );
    }
  };

  const cancelExport = () => {
    exportAbortRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsExporting(false);
    setExportProgress(0);
  };

  const activeChapter =
    VIDEO_CHAPTERS.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ||
    VIDEO_CHAPTERS[0];

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  return (
    <section id="video" className="py-20 px-6 sm:px-10 bg-[#FAF8F5] border-t border-[#E5DFD5]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-[#8C3B4A]">
              01. Maxsus Bayram Videosi · 48 Soniya
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#1A1618] tracking-tight text-balance">
              Onajonimiz Xamidaxon Haqida Film
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isExporting ? (
              <button
                type="button"
                onClick={cancelExport}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8C3B4A] text-white hover:bg-[#752F3C] transition-colors whitespace-nowrap shrink-0"
              >
                <Square className="w-4 h-4" />
                <span>To'xtatish ({exportProgress}%)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleExportVideo}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1A1618] text-[#FAF8F5] hover:bg-[#2F272B] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 text-[#D9B061]" />
                <span>Videoni Yuklab Olish (.webm)</span>
              </button>
            )}
          </div>
        </div>

        {exportError && (
          <div className="mb-6 p-4 rounded-lg border border-[#8C3B4A]/30 bg-[#8C3B4A]/5 text-sm text-[#8C3B4A]">
            {exportError}
          </div>
        )}

        {/* Video Frame Container */}
        <div
          ref={containerRef}
          className="relative rounded-2xl overflow-hidden bg-[#110D13] border border-[#DFD7CA] shadow-xl"
        >
          <div className="relative aspect-video w-full">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              onClick={togglePlay}
              className="w-full h-full block cursor-pointer"
            />

            {/* Center Play Trigger when paused */}
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Videoni ijro etish"
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/25 hover:bg-black/15 transition-colors group"
              >
                <span className="w-20 h-20 rounded-full bg-[#FAF8F5] text-[#1A1618] flex items-center justify-center shadow-2xl group-hover:scale-105 transition-transform">
                  <Play className="w-8 h-8 ml-1 fill-current" />
                </span>
                <span className="mt-4 text-sm font-medium text-[#FAF8F5] tracking-wide">
                  Filmni Ko'rish · "Bu mening onam" musiqasi bilan
                </span>
              </button>
            )}
          </div>

          {/* Player Controls Bar */}
          <div className="bg-[#18131B] text-[#FAF8F5] px-5 py-3.5 flex flex-col gap-3 border-t border-white/10">
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={TOTAL_DURATION}
                step={0.1}
                value={currentTime}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Video vaqt chizig'i"
                className="w-full accent-[#D9B061] cursor-pointer h-1.5"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#D9B061] text-[#141016] text-xs font-semibold hover:bg-[#E5C178] transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pauza</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Ijro etish</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(0)}
                  title="Boshidan"
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[#EAE3D9] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-tabular text-[#EAE3D9]/80">
                  {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#E5C887]">
                  <Film className="w-3.5 h-3.5" />
                  <span>{activeChapter.title}</span>
                </span>
                <button
                  type="button"
                  onClick={handleFullscreen}
                  title="To'liq ekran"
                  className="p-1.5 rounded-lg hover:bg-white/10 text-[#EAE3D9] transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Video Chapter Navigation Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {VIDEO_CHAPTERS.map((chap) => {
            const isActive = activeChapter.id === chap.id;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => {
                  seekTo(chap.startSec + 0.1);
                  if (!isPlayingRef.current) void togglePlay();
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  isActive
                    ? "bg-[#1A1618] text-[#FAF8F5] border-[#1A1618]"
                    : "bg-white text-[#1A1618] border-[#E5DFD5] hover:border-[#C59B48]"
                }`}
              >
                <span
                  className={`block text-xs font-mono-tabular ${
                    isActive ? "text-[#D9B061]" : "text-[#7A6F75]"
                  }`}
                >
                  0{chap.id} · {formatTime(chap.startSec)}
                </span>
                <span className="mt-1 block text-xs font-semibold leading-snug line-clamp-2">
                  {chap.kicker}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
