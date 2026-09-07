import Album from "@/components/Album";
import Countdown from "@/components/Countdown";
import FamilyDetails from "@/components/FamilyDetails";
import Hero from "@/components/Hero";
import Invitation from "@/components/Invitation";
import InvitationExperience from "@/components/InvitationExperience";
import Location from "@/components/Location";
import ThankYou from "@/components/ThankYou";
import WeddingDetails from "@/components/WeddingDetails";
import WeddingTimeline from "@/components/WeddingTimeline";
import { getWeddingDate, weddingConfig } from "@/lib/wedding";

type InvitePageShellProps = { guestName?: string };

export default function InvitePageShell({ guestName }: InvitePageShellProps) {
  const displayName = guestName?.trim() || "Quý khách";
  const weddingDate = getWeddingDate();

  return (
    <InvitationExperience guestName={displayName} musicUrl={weddingConfig.musicUrl}>
      <div className="invitation-page min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[var(--surface-canvas)]">
        <main id="wedding-content" tabIndex={-1} className="w-full max-w-full overflow-x-hidden bg-[var(--surface-paper)] outline-none">
          <Hero />
          <Invitation guestName={displayName} />
          <FamilyDetails />
          <WeddingDetails />
          <Countdown
            targetDate={weddingDate?.toISOString() ?? null}
            occasion={weddingDate ? "wedding" : "new-year"}
          />
          <WeddingTimeline />
          <Album />
          <Location />
          <ThankYou />
        </main>
      </div>
    </InvitationExperience>
  );
}
