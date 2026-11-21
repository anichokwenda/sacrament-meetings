import { notFound } from "next/navigation";
import Link from "next/link";
import MeetingDetail from "@/components/MeetingDetail";
import { getMeetingById, getMeetings } from "@/lib/meetings-db";

export default async function DetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
      <Link
        href={`/meetings/${meeting.id}/edit`}
        className="inline-flex rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 no-print"
      >
        Edit meeting
      </Link>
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