import MeetingForm from '@/components/MeetingForm';
import { updateMeeting } from '@/lib/actions';
import { getMeetingById } from '@/lib/meetings-db';
import { notFound } from 'next/navigation';

export default async function EditMeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  const meeting =
    Number.isSafeInteger(numericId) && numericId > 0
      ? await getMeetingById(numericId)
      : null;

  if (meeting == null) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Edit meeting</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Update the meeting schedule and program details.
        </p>
      </div>
      <MeetingForm
        action={updateMeeting.bind(null, id)}
        meeting={meeting}
        submitLabel="Save changes"
      />
    </div>
  );
}
