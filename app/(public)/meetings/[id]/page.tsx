import { notFound } from "next/navigation";
import Link from "next/link";
import MeetingDetail from "@/components/MeetingDetail";
import { getMeetingById, getMeetings } from "@/lib/meetings-db";
import type { Metadata } from "next";
import { auth } from "@/auth";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const numericId = Number(id);
  const meeting =
    Number.isInteger(numericId) && numericId > 0
      ? await getMeetingById(numericId)
      : null;

  if (!meeting) {
    return {
      title: "Meeting Not Found",
      description: "The requested sacrament meeting could not be found.",
    };
  }

  return {
    title: `Sacrament Meeting - ${meeting.date}`,
    description: `Sacrament meeting on ${meeting.date}, presided over by ${meeting.presiding}.`,
    openGraph: {
      title: `Sacrament Meeting - ${meeting.date}`,
      description: `Sacrament meeting on ${meeting.date}, presided over by ${meeting.presiding}.`,
      images: ["/images/chapel.svg"],
    },
  };
}

export default async function DetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;
  const numericId = Number(id);
  const meeting =
    Number.isInteger(numericId) && numericId > 0
      ? await getMeetingById(numericId)
      : null;

  if (!meeting) {
    return notFound();
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <Link href="/meetings" className="inline-flex items-center text-sm text-zinc-500 hover:text-zinc-900 transition no-print">
        ← Back to Meetings
      </Link>
      {session ? (
        <Link
          href={`/meetings/${meeting.id}/edit`}
          className="inline-flex rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 no-print"
        >
          Edit meeting
        </Link>
      ) : null}
      <MeetingDetail meeting={meeting} />
    </div>
  );
}

export async function generateStaticParams() {
  const meetings = await getMeetings();
  return meetings.map((m) => ({
    id: String(m.id),
  }));
}