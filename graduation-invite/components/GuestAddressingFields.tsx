"use client";

import { useId, useState } from "react";

import { ADDRESSING_DEFAULTS, ADDRESSING_PRESETS, invitationCopy, type Addressing } from "@/lib/addressing";

const inputClass = "mt-2 min-h-11 w-full min-w-0 rounded-[12px] border border-[#cbd3cc] bg-white px-3 py-2 text-sm text-[#26322b] outline-none transition focus:border-[#344b3c] focus:ring-2 focus:ring-[#344b3c]/15 md:mt-0";
const suggestions = {
  self: ["cháu", "chúng cháu", "con", "chúng con", "em", "chúng em", "mình", "chúng mình", "chúng tôi"],
  guest: ["ông", "bà", "ông bà", "bác", "cô", "chú", "dì", "cậu", "mợ", "anh", "chị", "anh chị", "em", "bạn", "hai bạn", "quý khách"],
  opening: ["Trân trọng kính mời", "Kính mời", "Thân mời"],
};

export default function GuestAddressingFields({ initialName = "", initialAddressing, editing = false }: {
  initialName?: string;
  initialAddressing?: Addressing | null;
  editing?: boolean;
}) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [addressing, setAddressing] = useState<Addressing>(initialAddressing ?? {});
  const copy = invitationCopy(name, addressing);
  const selectedPreset = ADDRESSING_PRESETS.findIndex((preset) =>
    preset.self === addressing.self && preset.guest === addressing.guest && preset.opening === addressing.opening,
  );
  const update = (field: keyof Addressing, value: string) => setAddressing((current) => ({ ...current, [field]: value }));

  return (
    <div className="contents">
      <label className="block min-w-0" htmlFor={`${id}-name`}>
        <span className="block text-sm font-semibold text-[#5e6b62] md:sr-only">Tên khách mời</span>
        <input id={`${id}-name`} name="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nguyễn Văn A" required maxLength={120} autoComplete="name" className={inputClass} />
        {editing ? <span className="mt-2 block break-words text-xs leading-5 text-[#68766d]">{copy.self} · {copy.guest} · {copy.opening}</span> : null}
      </label>
      <input type="hidden" name="addressing" value={JSON.stringify(addressing)} />
      <details open={!editing} className="order-last col-span-full min-w-0 rounded-[12px] border border-[#d6ddd7] bg-[#f7f9f6] px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-[#344b3c]">Xưng hô trên thiệp</summary>
        <div className="mt-4 grid min-w-0 gap-5 lg:grid-cols-2">
          <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
            <legend className="sr-only">Xưng hô trên thiệp</legend>
            <label className="min-w-0 sm:col-span-2">
              <span className="text-xs font-semibold text-[#5e6b62]">Chọn preset</span>
              <select aria-label="Chọn preset" value={selectedPreset < 0 ? "" : String(selectedPreset)} onChange={(event) => {
                if (event.target.value === "default") { setAddressing({}); return; }
                const preset = ADDRESSING_PRESETS[Number(event.target.value)];
                if (event.target.value && preset) setAddressing((current) => ({ ...current, self: preset.self, guest: preset.guest, opening: preset.opening }));
              }} className={inputClass}>
                <option value="">Tùy chỉnh / mặc định hiện tại</option>
                <option value="default">Dùng mặc định, giữ nguyên tên khách</option>
                {ADDRESSING_PRESETS.map((preset, index) => <option key={preset.label} value={index}>{preset.label}</option>)}
              </select>
            </label>
            {([['self', 'Người mời tự xưng'], ['guest', 'Cách gọi khách'], ['opening', 'Lời mở đầu']] as const).map(([field, label]) => (
              <label key={field} className="min-w-0">
                <span className="text-xs font-semibold text-[#5e6b62]">{label}</span>
                <input aria-label={label} list={`${id}-${field}-options`} value={addressing[field] ?? ""} placeholder={ADDRESSING_DEFAULTS[field]} maxLength={field === "opening" ? 120 : 80} onChange={(event) => update(field, event.target.value)} className={inputClass} />
                <datalist id={`${id}-${field}-options`}>{suggestions[field].map((value) => <option key={value} value={value} />)}</datalist>
              </label>
            ))}
            <label className="min-w-0">
              <span className="text-xs font-semibold text-[#5e6b62]">Tên hiển thị ghi đè (không bắt buộc)</span>
              <input aria-label="Tên hiển thị ghi đè" value={addressing.displayName ?? ""} placeholder="Hai bác và gia đình" maxLength={200} onChange={(event) => update("displayName", event.target.value)} className={inputClass} />
            </label>
            <p className="text-xs leading-5 text-[#68766d] sm:col-span-2">Chọn gợi ý hoặc nhập cách xưng hô riêng. Để trống dùng mặc định; tên hiển thị ghi đè sẽ được giữ nguyên.</p>
          </fieldset>
          <div aria-label="Xem trước lời mời" aria-live="polite" className="min-w-0 rounded-[12px] border border-[#d6ddd7] bg-white p-4 text-sm leading-7 break-words text-[#344b3c] sm:p-5">
            <p className="mb-3 text-[10px] font-semibold tracking-[0.15em] text-[#68766d]">XEM TRƯỚC TRÊN THIỆP</p>
            <p className="font-semibold">{copy.opening} {copy.displayName}</p>
            <p className="mt-3">{copy.invitation}</p>
            <p className="mt-3">{copy.message}</p>
            <p className="mt-3">{copy.thanks}</p>
          </div>
        </div>
      </details>
    </div>
  );
}
