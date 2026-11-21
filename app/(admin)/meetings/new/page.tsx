import MeetingForm from '@/components/MeetingForm';
import { createMeeting } from '@/lib/actions';

export default function NewMeetingPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Create meeting</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Add the meeting schedule and program details.
        </p>
      </div>
      <MeetingForm action={createMeeting} submitLabel="Create meeting" />
    </div>
  );
}
