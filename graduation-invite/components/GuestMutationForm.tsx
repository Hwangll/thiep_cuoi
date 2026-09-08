"use client";
import type { GuestMutationResult } from "@/lib/guest-errors";
import { useState, type ComponentProps } from "react";
type Props = Omit<ComponentProps<'form'>, 'action'> & { action: (data: FormData) => Promise<GuestMutationResult> };
export default function GuestMutationForm({action, children, ...props}: Props) {
  const [error, setError] = useState('');
  async function save(data: FormData) {
    setError('');
    try { const result = await action(data); setError(result.error ?? ""); }
    catch { setError('Không gửi được yêu cầu lưu. Hãy kiểm tra kết nối và đăng nhập admin rồi thử lại.'); }
  }
  return <form {...props} action={save}>{children}{error ? <p role="alert" className="order-last col-span-full text-sm leading-6 text-[#a13b3b]">{error}</p> : null}</form>;
}
