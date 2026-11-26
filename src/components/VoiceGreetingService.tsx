import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Mic, Pause, Play, Sparkles, Volume2 } from "lucide-react";
import { LONG_BIRTHDAY_SPEECH_UZ } from "../data/familyData";
import { motherSong } from "../audio/motherSongEngine";

interface VoiceGreetingServiceProps {
  externalPrompt?: { senderRole: string; note: string } | null;
}

const SENDER_OPTIONS = [
  { id: "family", label: "Butun oila nomidan" },
  { id: "ikromjon", label: "Ikromjon (Turmush o'rtog'i)" },
  { id: "islomjon", label: "Islomjon (O'g'li)" },
  { id: "abubakir", label: "Abubakir (O'g'li)" },
  { id: "rayyonaxon", label: "Rayyonaxon (Qizi)" },
];

const VOICE_OPTIONS = [
  { id: "Kore", label: "Dilnoza ovozi", detail: "Mayin va ta'sirli" },
  { id: "Zephyr", label: "Madina ovozi", detail: "Yorqin va tantanali" },
];

export function VoiceGreetingService({ externalPrompt }: VoiceGreetingServiceProps) {
  const [speechText, setSpeechText] = useState(LONG_BIRTHDAY_SPEECH_UZ);
  const [selectedSender, setSelectedSender] = useState("family");
  const [selectedVoice, setSelectedVoice] = useState<"Kore" | "Zephyr">("Kore");

  const [isWriting, setIsWriting] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (externalPrompt) {
      void handleWriteWithAI(externalPrompt.senderRole, externalPrompt.note);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      motherSong.setDucking(false);
    };
  }, [audioUrl]);

  const handleWriteWithAI = async (senderLabel?: string, customNote?: string) => {
    setIsWriting(true);
    setErrorMsg(null);
    const senderObj = SENDER_OPTIONS.find((s) => s.id === selectedSender);
    try {
      const res = await fetch("/api/generate-greeting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderRole: senderLabel || senderObj?.label || "Butun oila",
          tone: "samimiy, she'riy, mehrli va ko'zga yosh keltiradigan darajada ta'sirli",
          customNote: customNote || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Matn yaratishda xatolik yuz berdi.");
      }
      setSpeechText(data.text);
      // Invalidate old audio so user generates fresh speech for the new text
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Xatolik yuz berdi.");
    } finally {
      setIsWriting(false);
    }
  };

  const handleGenerateAndPlayVoice = async () => {
    if (!speechText.trim()) return;
    setIsGeneratingAudio(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: speechText,
          voiceName: selectedVoice,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Ovoz yaratishda xatolik yuz berdi.");
      }

      const byteCharacters = atob(data.audioBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const wavBlob = new Blob([new Uint8Array(byteNumbers)], { type: "audio/wav" });
      const nextUrl = URL.createObjectURL(wavBlob);

      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(nextUrl);

      if (audioRef.current) {
        audioRef.current.src = nextUrl;
        motherSong.setDucking(true);
        await audioRef.current.play();
        setIsPlayingVoice(true);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Ovozni ijro etishda xatolik.");
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const togglePlayExisting = async () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (isPlayingVoice) {
      el.pause();
      setIsPlayingVoice(false);
      motherSong.setDucking(false);
    } else {
      motherSong.setDucking(true);
      await el.play();
      setIsPlayingVoice(true);
    }
  };

  const formatSec = (s: number) => {
    if (!Number.isFinite(s)) return "00:00";
    const m = Math.floor(s / 60);
    const rem = Math.floor(s % 60);
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const wordCount = speechText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <section
      id="ovozli-tabrik"
      className="py-20 px-6 sm:px-10 bg-[#F3EFE8] border-t border-[#E5DFD5]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-[#8C3B4A]">
            02. Tug'ilgan Kun Tabrik Xizmati
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#1A1618] tracking-tight text-balance">
            Chiroyli Qiz Ovozida Uzoq Tabrik
          </h2>
          <p className="mt-3 text-base text-[#554B50] leading-relaxed">
            Onajonimiz Xamidaxon uchun maxsus tayyorlangan uzoq, samimiy tabrik so'zini
            tinglang yoki oila a'zolari nomidan yangi tabrik yozdirib, ovozli shaklda ijro
            eting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Speech Editor & Controls */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2DAD0] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <span className="text-xs font-mono-tabular text-[#7A6F75]">
                Tabrik matni · {wordCount} so'z
              </span>
              <button
                type="button"
                onClick={() => handleWriteWithAI()}
                disabled={isWriting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#FAF8F5] border border-[#D9CEBE] text-[#1A1618] hover:border-[#C59B48] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isWriting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#8C3B4A]" />
                )}
                <span>Yangi uzun tabrik yozish</span>
              </button>
            </div>

            {/* Sender selector */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-[#554B50] mb-2">
                Kimning nomidan tabrik yo'llansin?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SENDER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedSender(opt.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      selectedSender === opt.id
                        ? "bg-[#1A1618] text-[#FAF8F5]"
                        : "bg-[#F5F1EA] text-[#4A4146] hover:bg-[#EAE3D7]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={speechText}
              onChange={(e) => setSpeechText(e.target.value)}
              rows={11}
              className="w-full rounded-xl border border-[#DFD7CA] bg-[#FAF8F5] p-4 text-sm sm:text-base text-[#1A1618] leading-relaxed focus:outline-none focus:border-[#C59B48] resize-y"
              placeholder="Onajonga atalgan samimiy tabrik so'zlarini kiriting..."
            />

            {errorMsg && (
              <div className="mt-4 p-3.5 rounded-lg bg-[#8C3B4A]/10 border border-[#8C3B4A]/30 text-xs sm:text-sm text-[#8C3B4A]">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Right: Sweet Girl's Voice Studio */}
          <div className="lg:col-span-5 bg-[#18131B] text-[#FAF8F5] rounded-2xl p-6 sm:p-8 border border-[#302735] shadow-lg">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#D9B061]">
                  Ovozli Studiya
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold">
                  Xamidaxon Uchun Tabrik
                </h3>
              </div>
              <Mic className="w-6 h-6 text-[#D9B061] shrink-0" />
            </div>

            {/* Voice Selection */}
            <div className="mt-6">
              <p className="text-xs text-[#EAE3D9]/75 mb-2.5">Diktor qiz ovozini tanlang</p>
              <div className="grid grid-cols-2 gap-2.5">
                {VOICE_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVoice(v.id as "Kore" | "Zephyr")}
                    className={`p-3 rounded-xl text-left border transition-colors ${
                      selectedVoice === v.id
                        ? "bg-[#D9B061]/15 border-[#D9B061] text-[#FAF8F5]"
                        : "bg-white/5 border-white/10 text-[#EAE3D9]/80 hover:bg-white/10"
                    }`}
                  >
                    <span className="block text-sm font-semibold">{v.label}</span>
                    <span className="block text-xs text-[#EAE3D9]/65 mt-0.5">
                      {v.detail}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate & Play Primary CTA */}
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleGenerateAndPlayVoice}
                disabled={isGeneratingAudio || !speechText.trim()}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-[#D9B061] text-[#141016] text-sm font-semibold hover:bg-[#E7C278] transition-colors disabled:opacity-60"
              >
                {isGeneratingAudio ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Chiroyli ovoz tayyorlanmoqda...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Chiroyli Qiz Ovozida Tinglash</span>
                  </>
                )}
              </button>

              {audioUrl && (
                <div className="mt-2 p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <button
                      type="button"
                      onClick={togglePlayExisting}
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#FAF8F5] text-[#141016] text-xs font-semibold hover:bg-[#EAE3D9] transition-colors whitespace-nowrap shrink-0"
                    >
                      {isPlayingVoice ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pauza</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Qayta tinglash</span>
                        </>
                      )}
                    </button>

                    <span className="text-xs font-mono-tabular text-[#EAE3D9]/80">
                      {formatSec(audioProgress)} / {formatSec(audioDuration)}
                    </span>
                  </div>

                  {/* Subtle Static Waveform Bars */}
                  <div className="flex items-end gap-1 h-8 mb-3">
                    {Array.from({ length: 28 }, (_, i) => {
                      const pct = audioDuration > 0 ? audioProgress / audioDuration : 0;
                      const barPct = i / 28;
                      const height = 28 + Math.sin(i * 0.9) * 18 + Math.cos(i * 1.7) * 12;
                      return (
                        <div
                          key={i}
                          style={{ height: `${Math.max(18, Math.min(100, height))}%` }}
                          className={`flex-1 rounded-sm transition-colors ${
                            barPct <= pct ? "bg-[#D9B061]" : "bg-white/15"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <a
                    href={audioUrl}
                    download="Xamidaxon-Ovozli-Tabrik.wav"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C887] hover:underline underline-offset-4"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Ovozli tabrikni yuklab olish (.wav)</span>
                  </a>
                </div>
              )}
            </div>

            <audio
              ref={audioRef}
              onTimeUpdate={(e) => setAudioProgress(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
              onEnded={() => {
                setIsPlayingVoice(false);
                motherSong.setDucking(false);
              }}
              onPause={() => {
                setIsPlayingVoice(false);
                motherSong.setDucking(false);
              }}
              className="hidden"
            />

            <p className="mt-5 text-xs text-[#EAE3D9]/65 leading-relaxed">
              Ovozli tabrik ijro etilganda fon musiqasi ("Bu mening onam") avtomatik ravishda
              pasayib, tabrik tugagach yana mayin ko'tariladi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
