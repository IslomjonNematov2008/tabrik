import { useState } from "react";
import { Heart, Mic, X } from "lucide-react";
import { ASSETS, FAMILY_MEMBERS, MOTHER_PROFILE, type FamilyMember } from "../data/familyData";

interface FamilyTreeSectionProps {
  onSendVoiceForMember: (senderRole: string, note: string) => void;
}

export function FamilyTreeSection({ onSendVoiceForMember }: FamilyTreeSectionProps) {
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  const parents = FAMILY_MEMBERS.filter((m) => m.generation === "parents");
  const birthParents = FAMILY_MEMBERS.filter((m) => m.generation === "birthParents");
  const husband = FAMILY_MEMBERS.find((m) => m.id === "ikromjon")!;
  const children = FAMILY_MEMBERS.filter((m) => m.generation === "children");

  return (
    <section id="oila" className="py-20 px-6 sm:px-10 bg-[#FAF8F5] border-t border-[#E5DFD5]">
      <div className="max-w-6xl mx-auto">
        {/* Editorial Intro Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-16">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-[#8C3B4A]">
              03. Oila Shajarasi va Ehtirom
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#1A1618] tracking-tight text-balance">
              Bir Qalb Atrofida Birlashgan Oila
            </h2>
            <p className="mt-4 text-base text-[#554B50] leading-relaxed max-w-xl">
              {MOTHER_PROFILE.birthDate} sanasida tug'ilgan muhtarama onajonimiz{" "}
              <strong className="font-semibold text-[#1A1618]">{MOTHER_PROFILE.name}</strong>{" "}
              bugun {MOTHER_PROFILE.age} yoshni qarshi olmoqdalar. Ularni ulg'aytirgan va
              duoda bo'lgan ota-onalari, sadoqatli umr yo'ldoshlari hamda uch nafar
              farzandlari nomidan abadiy minnatdorlik sahifasi.
            </p>

            {/* Clean unboxed stats row */}
            <div className="mt-8 pt-6 border-t border-[#E5DFD5] grid grid-cols-3 gap-4">
              <div>
                <p className="font-display text-3xl font-semibold text-[#1A1618] font-mono-tabular">
                  42
                </p>
                <p className="text-xs text-[#6E6368] mt-1">Nurli yosh</p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-[#1A1618] font-mono-tabular">
                  2 + 1
                </p>
                <p className="text-xs text-[#6E6368] mt-1">2 o'g'il va 1 qiz</p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-[#1A1618] font-mono-tabular">
                  26.11
                </p>
                <p className="text-xs text-[#6E6368] mt-1">1984-yil tug'ilgan</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-[#E5DFD5] bg-[#EAE3D9]">
              <img
                src={ASSETS.bouquet}
                alt="Xamidaxon uchun atirgul guldastasi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Generation 1: Parents & Birth Parents */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5DFD5]">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#8C3B4A]">
              Ota-Onalari · Duogo'y Suyanchlar
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {parents.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMember(m)}
                  className="text-left p-4 rounded-xl bg-[#FAF8F5] border border-[#E5DFD5] hover:border-[#C59B48] transition-colors"
                >
                  <p className="text-xs text-[#7A6F75]">{m.role}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#1A1618]">
                    {m.name}
                  </p>
                  <p className="mt-1.5 text-xs text-[#554B50]">{m.relationDetail}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5DFD5]">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#8C3B4A]">
              O'z Tug'ishgan (Radnoy) Ota-Onalari
            </p>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {birthParents.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMember(m)}
                  className="text-left p-4 rounded-xl bg-[#FAF8F5] border border-[#E5DFD5] hover:border-[#C59B48] transition-colors"
                >
                  <p className="text-xs text-[#7A6F75]">{m.role}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#1A1618]">
                    {m.name}
                  </p>
                  <p className="mt-1.5 text-xs text-[#554B50]">{m.relationDetail}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generation 2: Center Couple (Xamidaxon & Ikromjon) */}
        <div className="mb-10 p-6 sm:p-10 rounded-2xl bg-[#18131B] text-[#FAF8F5] border border-[#302735]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#D9B061]">
                Bayram Qahramoni · 26.11.1984
              </p>
              <h3 className="mt-2 font-display text-4xl sm:text-5xl font-semibold">
                {MOTHER_PROFILE.name}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[#EAE3D9]/85 leading-relaxed">
                Oila quyoshi, farzandlarining jannati, mehribon va oqila ona. Bugun
                42 bahoringiz barchamizga quvonch va shukronalik olib keldi.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMember(husband)}
              className="text-left p-6 rounded-xl bg-white/5 border border-[#D9B061]/35 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#D9B061] font-mono-tabular uppercase tracking-wider">
                  {husband.role}
                </span>
                <Heart className="w-4 h-4 text-[#D9B061]" />
              </div>
              <p className="mt-2 font-display text-3xl font-semibold text-[#FAF8F5]">
                {husband.name}
              </p>
              <p className="mt-2 text-sm text-[#EAE3D9]/80 leading-relaxed">
                {husband.dedication}
              </p>
            </button>
          </div>
        </div>

        {/* Generation 3: Children (Islomjon, Abubakir, Rayyonaxon) */}
        <div>
          <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#8C3B4A] mb-4">
            Farzandlari · Ikki O'g'il va Bir Qiz
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {children.map((child, idx) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedMember(child)}
                className="text-left p-6 rounded-2xl bg-white border border-[#E5DFD5] hover:border-[#C59B48] transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono-tabular text-[#7A6F75]">
                    0{idx + 1} · {child.role}
                  </p>
                  <h4 className="mt-2 font-display text-3xl font-semibold text-[#1A1618]">
                    {child.name}
                  </h4>
                  <p className="mt-2 text-sm text-[#554B50] leading-relaxed">
                    {child.dedication}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#8C3B4A]">
                  <Mic className="w-3.5 h-3.5" />
                  <span>Ovozli tabrik tayyorlash</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Member Dedication Modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#FAF8F5] border border-[#DFD7CA] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#8C3B4A]">
                  {selectedMember.role} · {selectedMember.relationDetail}
                </p>
                <h3 className="mt-1.5 font-display text-3xl font-semibold text-[#1A1618]">
                  {selectedMember.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Yopish"
                className="p-2 rounded-lg hover:bg-black/5 text-[#554B50]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-5 text-base text-[#3A3236] leading-relaxed">
              {selectedMember.dedication}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-[#D9CEBE] text-[#1A1618] hover:bg-black/5"
              >
                Yopish
              </button>
              <button
                type="button"
                onClick={() => {
                  const m = selectedMember;
                  setSelectedMember(null);
                  onSendVoiceForMember(
                    `${m.name} (${m.role})`,
                    `Ushbu tabrikda ${m.name}ning onajon Xamidaxonga bo'lgan alohida mehr-muhabbatini va "${m.dedication}" mazmunini chiroyli qilib aks ettiring.`
                  );
                }}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-lg bg-[#1A1618] text-[#FAF8F5] hover:bg-[#2F272B]"
              >
                <Mic className="w-4 h-4 text-[#D9B061]" />
                <span>Shu kishi nomidan ovozli tabrik yaratish</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
