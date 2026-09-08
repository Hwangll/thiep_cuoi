"use client";

import Image from "next/image";
import { MusicNotes, SpeakerSlash } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { coupleNames, weddingPlaceholderImages } from "@/lib/wedding";

type InvitationExperienceProps = {
  children: ReactNode;
  guestName: string;
  guestHonorific: string | null;
  opening: string;
  musicUrl: string;
};

type OpeningState = "closed" | "opening" | "open";

export default function InvitationExperience({
  children,
  guestName,
  guestHonorific,
  opening,
  musicUrl,
}: InvitationExperienceProps) {
  const [openingState, setOpeningState] = useState<OpeningState>("closed");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayableMusic, setHasPlayableMusic] = useState(Boolean(musicUrl));
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (openingState === "open") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [openingState]);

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
            src={weddingPlaceholderImages[0].src}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,35,28,0.18)_0%,rgba(19,35,28,0.46)_52%,rgba(19,35,28,0.82)_100%)]" />
          <div className="invitation-cover__content">
            <p className="font-[family-name:var(--font-outfit)] text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-white/80">
              {opening}
            </p>
            {guestHonorific ? (
              <p className="mt-4 font-[family-name:var(--font-outfit)] text-sm font-medium tracking-[0.08em] text-white/90">
                {guestHonorific}
              </p>
            ) : null}
            <h1 className={`mx-auto w-full max-w-[13ch] break-words font-[family-name:var(--font-great-vibes)] text-[clamp(3rem,14vw,5rem)] leading-[0.98] text-white [overflow-wrap:anywhere] sm:max-w-[38rem] ${guestHonorific ? "mt-2" : "mt-4"}`}>
              {guestName}
            </h1>
            <div className="mx-auto my-6 h-px w-12 bg-white/50" />
            <p className="font-[family-name:var(--font-outfit)] text-sm tracking-[0.08em] text-white/86">
              đến chung vui cùng {coupleNames}
            </p>
            <button
              type="button"
              onClick={openInvitation}
              disabled={openingState === "opening"}
              className="mt-9 min-h-12 min-w-40 cursor-pointer border border-white bg-white px-7 font-[family-name:var(--font-outfit)] text-sm font-semibold tracking-[0.08em] text-[var(--forest-deep)] transition-[transform,background-color,color] duration-500 hover:-translate-y-0.5 hover:bg-transparent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait"
            >
              {openingState === "opening" ? "Đang mở thiệp" : "Mở thiệp"}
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
