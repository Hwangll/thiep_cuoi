'use client';

import { useEffect, useState } from "react";

type CopyInviteLinkButtonProps = {
  link: string;
};

export default function CopyInviteLinkButton({ link }: CopyInviteLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="min-h-10 cursor-pointer whitespace-nowrap rounded-[12px] border border-[#cbd3cc] px-3 py-2 text-xs font-semibold text-[#4d5c52] transition-transform hover:-translate-y-0.5 hover:bg-[#f2f5f2] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344b3c]"
    >
      {copied ? "Đã sao chép" : "Sao chép link"}
    </button>
  );
}
