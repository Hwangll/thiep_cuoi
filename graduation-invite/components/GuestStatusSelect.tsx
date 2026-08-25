'use client';

import type { GuestStatus } from "@/lib/guests";

type GuestStatusSelectProps = {
  name: string;
  defaultValue: GuestStatus;
};

const baseClassName = "min-h-11 w-full rounded-[12px] border px-3 py-2 text-sm font-medium outline-none transition focus:ring-2 focus:ring-offset-1";

function getStatusClassName(status: GuestStatus) {
  if (status === "attending") {
    return `${baseClassName} border-emerald-200 bg-emerald-50 text-emerald-800 focus:ring-emerald-700/20`;
  }

  if (status === "not-attending") {
    return `${baseClassName} border-red-200 bg-red-50 text-red-800 focus:ring-red-700/20`;
  }

  return `${baseClassName} border-amber-200 bg-amber-50 text-amber-800 focus:ring-amber-700/20`;
}

export default function GuestStatusSelect({ name, defaultValue }: GuestStatusSelectProps) {
  return (
    <select
      name={name}
      aria-label="Trạng thái khách mời"
      defaultValue={defaultValue}
      onChange={(event) => {
        event.currentTarget.className = getStatusClassName(event.currentTarget.value as GuestStatus);
      }}
      className={getStatusClassName(defaultValue)}
    >
      <option value="pending">Chưa phản hồi</option>
      <option value="attending">Có tham dự</option>
      <option value="not-attending">Không tham dự</option>
    </select>
  );
}
