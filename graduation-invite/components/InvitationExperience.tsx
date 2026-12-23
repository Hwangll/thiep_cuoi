"use client";

import Image from "next/image";
import { EnvelopeSimpleOpen, MusicNotes, SpeakerSlash } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import FallingPetals from "@/components/FallingPetals";
import Ornament from "@/components/Ornament";
import { invitationCopy as copy } from "@/lib/invitation-copy";
import { coupleNames, weddingConfig } from "@/lib/wedding";

type InvitationExperienceProps = {
  children: ReactNode;
  musicUrl: string;
};

type OpeningState = "closed" | "opening" | "open";

export default function InvitationExperience({
  children,
  musicUrl,
}: InvitationExperienceProps) {
  const [openingState, setOpeningState] = useState<OpeningState>("closed");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayableMusic, setHasPlayableMusic] = useState(Boolean(musicUrl));
  const audioRef = useRef<HTMLAudioElement>(null);

  // The cover is part of the page, so always start at the top, also after a reload.
  useEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => () => audioRef.current?.pause(), []);

  async function playMusic() {
    const audio = audioRef.current;
    if (!audio || !hasPlayableMusic) return;

    try {
      audio.volume = 0.34;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  function openInvitation() {
    if (openingState !== "closed") return;

    setOpeningState("opening");
    void playMusic();
    window.setTimeout(() => {
      setOpeningState("open");
      window.scrollTo({ top: 0, behavior: "instant" });
      window.requestAnimationFrame(() => {
        document.getElementById("wedding-content")?.focus({ preventScroll: true });
      });
    }, 720);
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    await playMusic();
  }

  return (
    <>
      {musicUrl ? (
        <audio
          ref={audioRef}
          src={musicUrl}
          loop
          preload="metadata"
          onError={() => {
            setHasPlayableMusic(false);
            setIsPlaying(false);
          }}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />
      ) : null}

      {openingState !== "open" ? (
        <section
          aria-label="Mở thiệp cưới"
          className={`invitation-cover ${openingState === "opening" ? "invitation-cover--opening" : ""}`}
        >
          <Image
            src={weddingConfig.coverImage.src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="slow-zoom object-cover object-[45%_50%] md:object-[50%_38%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,35,28,0.62)_0%,rgba(19,35,28,0.42)_42%,rgba(19,35,28,0.04)_60%,rgba(19,35,28,0.45)_100%)]" />
          <FallingPetals />
          <div className="photo-edge-fade" />
          <div className="invitation-cover__content">
            <p className="font-[family-name:var(--font-outfit)] text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-white/90">
              {copy.opening}
            </p>
            <h1 className="mx-auto mt-4 w-full font-[family-name:var(--font-great-vibes)] text-[clamp(3.4rem,18vw,5rem)] leading-[0.98] text-white">
              {copy.guest}
            </h1>
            <Ornament className="my-3 text-white/75" />
            <p className="font-[family-name:var(--font-outfit)] text-balance text-[0.95rem] leading-7 tracking-[0.04em] text-white/90 sm:text-sm sm:tracking-[0.08em]">
              đến chung vui cùng <span className="whitespace-nowrap">{coupleNames}</span>
            </p>
            <button
              type="button"
              onClick={openInvitation}
              disabled={openingState === "opening"}
              className="invitation-cover__button inline-flex min-h-14 cursor-pointer items-center gap-4 rounded-full bg-white py-2 pl-7 pr-2 font-[family-name:var(--font-outfit)] text-sm font-semibold tracking-[0.08em] text-[var(--forest-deep)] transition-[transform,background-color,color] duration-500 hover:bg-[var(--surface-warm)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"
            >
              {openingState === "opening" ? "Đang mở thiệp" : "Mở thiệp"}
              <span className="flex size-10 items-center justify-center rounded-full bg-[var(--forest-deep)] text-white">
                <EnvelopeSimpleOpen aria-hidden="true" size={19} weight="light" />
              </span>
            </button>
          </div>
        </section>
      ) : (
        <div className="invitation-content-enter">{children}</div>
      )}

      {openingState === "open" && hasPlayableMusic ? (
        <button
          type="button"
          onClick={() => void toggleMusic()}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
          className="fixed bottom-4 right-4 z-50 flex size-12 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/90 text-[var(--forest)] shadow-[0_12px_35px_rgba(27,45,36,0.2)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--forest)]"
        >
          {isPlaying ? (
            <MusicNotes aria-hidden="true" size={22} weight="light" className="animate-music-spin-slow" />
          ) : (
            <SpeakerSlash aria-hidden="true" size={22} weight="light" />
          )}
        </button>
      ) : null}
    </>
  );
}
