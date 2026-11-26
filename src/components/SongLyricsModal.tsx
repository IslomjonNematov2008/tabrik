import { Music, Pause, Play, Volume2, X } from "lucide-react";
import { SONG_LYRICS_BU_MENING_ONAM } from "../data/familyData";

interface SongLyricsModalProps {
  open: boolean;
  onClose: () => void;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onVolumeChange: (val: number) => void;
}

export function SongLyricsModal({
  open,
  onClose,
  isPlaying,
  volume,
  onTogglePlay,
  onVolumeChange,
}: SongLyricsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#18131B] text-[#FAF8F5] border border-[#D9B061]/35 p-6 sm:p-8 shadow-2xl max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D9B061]/15 border border-[#D9B061]/35 flex items-center justify-center text-[#D9B061] shrink-0">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold">
                {SONG_LYRICS_BU_MENING_ONAM.title}
              </h3>
              <p className="text-xs text-[#EAE3D9]/70">
                {SONG_LYRICS_BU_MENING_ONAM.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg hover:bg-white/10 text-[#EAE3D9]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Playback & Volume Controls */}
        <div className="mt-5 p-4 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D9B061] text-[#141016] text-xs font-semibold hover:bg-[#E5C277] transition-colors whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Musiqani to'xtatish</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Musiqani yoqish</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2.5 flex-1 max-w-[200px]">
            <Volume2 className="w-4 h-4 text-[#D9B061] shrink-0" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Musiqa balandligi"
              className="w-full accent-[#D9B061] cursor-pointer h-1.5"
            />
          </div>
        </div>

        {/* Song Verses */}
        <div className="mt-6 space-y-6">
          {SONG_LYRICS_BU_MENING_ONAM.verses.map((verse, idx) => (
            <div key={idx} className="space-y-1.5">
              <p className="text-xs font-mono-tabular text-[#D9B061]/80">
                0{idx + 1}-band
              </p>
              {verse.map((line, lineIdx) => (
                <p
                  key={lineIdx}
                  className="font-display text-xl sm:text-2xl text-[#FAF8F5]/95 leading-snug"
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
