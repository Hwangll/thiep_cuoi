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

import { invitationCopy, splitGuestDisplayName, type Addressing } from "@/lib/addressing";

type InvitePageShellProps = { guestName?: string; addressing?: Addressing | null };

export default function InvitePageShell({ guestName, addressing }: InvitePageShellProps) {
  const copy = invitationCopy(guestName, addressing);
  const guestHeading = splitGuestDisplayName(copy.displayName, copy.guest);
  const weddingDate = getWeddingDate();

  return (
    <InvitationExperience guestName={guestHeading.name} guestHonorific={guestHeading.honorific} opening={copy.opening} musicUrl={weddingConfig.musicUrl}>
      <div className="invitation-page min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[var(--surface-canvas)]">
        <main id="wedding-content" tabIndex={-1} className="w-full max-w-full overflow-x-hidden bg-[var(--surface-paper)] outline-none">
          <Hero />
          <Invitation copy={copy} />
          <FamilyDetails />
          <WeddingDetails copy={copy} />
          <Countdown
            copy={copy}
            targetDate={weddingDate?.toISOString() ?? null}
          />
          <WeddingTimeline />
          <Album copy={copy} />
          <Location copy={copy} />
          <ThankYou copy={copy} />
        </main>
      </div>
    </InvitationExperience>
  );
}
