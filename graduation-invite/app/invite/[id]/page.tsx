import type { Metadata } from "next";
import { connection } from "next/server";

import InvitePageShell from "@/components/InvitePageShell";
import { getGuestInvitePath, readGuestById } from "@/lib/guests";
import { coupleNames } from "@/lib/wedding";

type InvitePageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: InvitePageProps): Promise<Metadata> {
  await connection();
  const guest = await readGuestById((await params).id);
  if (!guest) return { title: `Thiệp cưới | ${coupleNames}`, robots: { index: false, follow: false } };
  return { title: `Thiệp cưới gửi ${guest.name} | ${coupleNames}`, alternates: { canonical: getGuestInvitePath(guest.id) }, robots: { index: false, follow: false } };
}

export default async function InvitePage({ params }: InvitePageProps) {
  await connection();
  const guest = await readGuestById((await params).id);
  return <InvitePageShell guestName={guest?.name} addressing={guest?.addressing} />;
}
