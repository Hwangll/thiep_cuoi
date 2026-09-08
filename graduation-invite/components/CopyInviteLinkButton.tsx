'use client';

import { useEffect, useRef, useState } from "react";

import { buildInviteShareMessage, parseAddressing } from "@/lib/addressing";

type CopyInviteLinkButtonProps = {
  link: string;
  message: string;
};

type CopyStatus = "idle" | "success" | "error";

const buttonLabel: Record<CopyStatus, string> = {
  idle: "Sao chép tin nhắn",
  success: "Đã sao chép",
  error: "Không thể sao chép",
};

function messageFromCurrentForm(button: HTMLButtonElement, link: string, fallback: string) {
  if (!button.form) {
    return fallback;
  }

  const formData = new FormData(button.form);
  const name = formData.get("name");
  const rawAddressing = formData.get("addressing");

  if (typeof name !== "string" || typeof rawAddressing !== "string") {
    return fallback;
  }

  try {
    const addressing = parseAddressing(JSON.parse(rawAddressing));
    return addressing === null ? fallback : buildInviteShareMessage(name, addressing, link);
  } catch {
    return fallback;
  }
}

export default function CopyInviteLinkButton({ link, message }: CopyInviteLinkButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const [preparedMessage, setPreparedMessage] = useState(message);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const form = buttonRef.current?.form;

    if (!form) {
      return;
    }

    let animationFrame = 0;
    const updateMessage = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        if (buttonRef.current) {
          setPreparedMessage(messageFromCurrentForm(buttonRef.current, link, message));
        }
      });
    };

    form.addEventListener("input", updateMessage);
    form.addEventListener("change", updateMessage);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      form.removeEventListener("input", updateMessage);
      form.removeEventListener("change", updateMessage);
    };
  }, [link, message]);

  useEffect(() => {
    if (status === "idle") {
      return;
    }

    const timer = window.setTimeout(() => {
      setStatus("idle");
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [status]);

  const handleCopy = async (button: HTMLButtonElement) => {
    const currentMessage = messageFromCurrentForm(button, link, message);
    setPreparedMessage(currentMessage);

    try {
      await navigator.clipboard.writeText(currentMessage);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-w-0">
      <span className="mb-2 block text-xs font-semibold text-[#68766d] md:sr-only">Tin nhắn gửi kèm link</span>
      <div className="min-h-11 min-w-0 whitespace-pre-line rounded-[12px] bg-[#f2f5f2] px-3 py-2.5 text-xs leading-5 break-words text-[#59675e]">
        {preparedMessage}
      </div>
      <button
        ref={buttonRef}
        type="button"
        onClick={(event) => void handleCopy(event.currentTarget)}
        aria-live="polite"
        className="mt-2 min-h-10 cursor-pointer whitespace-nowrap rounded-[12px] border border-[#cbd3cc] px-3 py-2 text-xs font-semibold text-[#4d5c52] transition-transform hover:-translate-y-0.5 hover:bg-[#f2f5f2] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#344b3c]"
      >
        {buttonLabel[status]}
      </button>
    </div>
  );
}
