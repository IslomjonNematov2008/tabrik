import { useEffect, useState } from "react";
import { Download, Loader2, Music, Pause, Play } from "lucide-react";
import { motherSong } from "./audio/motherSongEngine";
import { Mother3DScene } from "./components/Mother3DScene";
import { TributeVideoSection } from "./components/TributeVideoSection";
import { VoiceGreetingService } from "./components/VoiceGreetingService";
import { FamilyTreeSection } from "./components/FamilyTreeSection";
import { SongLyricsModal } from "./components/SongLyricsModal";
import { MOTHER_PROFILE } from "./data/familyData";

export default function App() {
  const [musicState, setMusicState] = useState(motherSong.getState());
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [isZipDownloading, setIsZipDownloading] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [voicePrompt, setVoicePrompt] = useState<{
    senderRole: string;
    note: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = motherSong.subscribe(setMusicState);

    // Attempt automatic playback immediately; if browser autoplay blocks before gesture,
    // automatically start on the very first interaction anywhere on the page.
    let unlocked = false;
    const tryAutoPlay = async () => {
      if (unlocked) return;
      const started = await motherSong.start();
      if (started) {
        unlocked = true;
        window.removeEventListener("pointerdown", tryAutoPlay);
        window.removeEventListener("keydown", tryAutoPlay);
        window.removeEventListener("touchstart", tryAutoPlay);
      }
    };

    void tryAutoPlay();
    window.addEventListener("pointerdown", tryAutoPlay, { passive: true });
    window.addEventListener("keydown", tryAutoPlay, { passive: true });
    window.addEventListener("touchstart", tryAutoPlay, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener("pointerdown", tryAutoPlay);
      window.removeEventListener("keydown", tryAutoPlay);
      window.removeEventListener("touchstart", tryAutoPlay);
    };
  }, []);

  const handleDownloadZip = async () => {
    if (isZipDownloading) return;
    setIsZipDownloading(true);
    setZipError(null);
    try {
      const res = await fetch("/api/export-zip");
      if (!res.ok) {
        throw new Error("ZIP arxivni tayyorlashda xatolik yuz berdi.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Xamidaxon-Tugilgan-Kun-Sayti.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setZipError(err instanceof Error ? err.message : "ZIP yuklashda xatolik.");
    } finally {
      setIsZipDownloading(false);
    }
  };

  const handleSendVoiceForMember = (senderRole: string, note: string) => {
    setVoicePrompt({ senderRole, note });
    const el = document.getElementById("ovozli-tabrik");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A1618]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 border-b border-[#E5DFD5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#sahna-3d"
            className="font-display text-2xl font-bold tracking-tight text-[#1A1618] whitespace-nowrap shrink-0"
          >
            Xamidaxon
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#554B50]">
            <a
              href="#sahna-3d"
              className="hover:text-[#1A1618] transition-colors whitespace-nowrap shrink-0"
            >
              3D Sahna
            </a>
            <a
              href="#video"
              className="hover:text-[#1A1618] transition-colors whitespace-nowrap shrink-0"
            >
              Tabrik Videosi
            </a>
            <a
              href="#ovozli-tabrik"
              className="hover:text-[#1A1618] transition-colors whitespace-nowrap shrink-0"
            >
              Ovozli Tabrik
            </a>
            <a
              href="#oila"
              className="hover:text-[#1A1618] transition-colors whitespace-nowrap shrink-0"
            >
              Oila Shajarasi
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipDownloading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF8F5] bg-[#1A1618] rounded-lg hover:bg-[#2E272A] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isZipDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#D9B061]" />
              ) : (
                <Download className="w-4 h-4 text-[#D9B061]" />
              )}
              <span>Saytni ZIP Yuklash</span>
            </button>
          </div>
        </div>
      </header>

      {zipError && (
        <div className="bg-[#8C3B4A] text-white text-xs text-center py-2 px-4">
          {zipError}
        </div>
      )}

      <main className="flex-1">
        {/* 1. Interactive 3D Design Stage */}
        <Mother3DScene
          isMusicPlaying={musicState.isPlaying}
          onToggleMusic={() => void motherSong.toggle()}
          onOpenLyrics={() => setLyricsOpen(true)}
        />

        {/* 2. Dedicated Tribute Film & Video Export */}
        <TributeVideoSection />

        {/* 3. Sweet Girl's Voice Long Birthday Greeting Service */}
        <VoiceGreetingService externalPrompt={voicePrompt} />

        {/* 4. Family Tree & Honoring All Parents, Husband & Children */}
        <FamilyTreeSection onSendVoiceForMember={handleSendVoiceForMember} />
      </main>

      {/* Clean Editorial Footer */}
      <footer className="bg-[#141016] text-[#EAE3D9] py-12 px-6 sm:px-10 border-t border-[#2E2631]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-2xl font-semibold text-[#FAF8F5]">
              {MOTHER_PROFILE.name} — {MOTHER_PROFILE.birthDate}
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[#EAE3D9]/70 max-w-xl leading-relaxed">
              Turmush o'rtog'i Ikromjon · Farzandlari Islomjon, Abubakir, Rayyonaxon ·
              Ota-onalari Ne'matjon, Ashurxon, Muhammadali, Muqaddamxon.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setLyricsOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-white/15 text-[#FAF8F5] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <Music className="w-4 h-4 text-[#D9B061]" />
              <span>"Bu mening onam" qo'shig'i</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipDownloading}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#D9B061] text-[#141016] hover:bg-[#E7C278] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Tayyor saytni ZIP qilish</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Compact Persistent Audio Controller Bar ("Bu mening onam") */}
      <div className="fixed bottom-4 right-4 z-30">
        <div className="flex items-center gap-2 bg-[#1A1618] text-[#FAF8F5] border border-[#D9B061]/40 rounded-xl px-3 py-2 shadow-xl">
          <button
            type="button"
            onClick={() => void motherSong.toggle()}
            aria-label={musicState.isPlaying ? "Musiqani to'xtatish" : "Musiqani yoqish"}
            className="w-8 h-8 rounded-lg bg-[#D9B061] text-[#141016] flex items-center justify-center hover:bg-[#E7C278] transition-colors shrink-0"
          >
            {musicState.isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setLyricsOpen(true)}
            className="text-left pr-1"
          >
            <span className="block text-xs font-semibold leading-tight whitespace-nowrap">
              Bu mening onam
            </span>
            <span className="block text-[11px] text-[#D9B061] leading-tight whitespace-nowrap">
              {musicState.isPlaying ? "Yangramoqda" : "Tinglash uchun bosing"}
            </span>
          </button>
        </div>
      </div>

      <SongLyricsModal
        open={lyricsOpen}
        onClose={() => setLyricsOpen(false)}
        isPlaying={musicState.isPlaying}
        volume={musicState.volume}
        onTogglePlay={() => void motherSong.toggle()}
        onVolumeChange={(v) => motherSong.setVolume(v)}
      />
    </div>
  );
}
