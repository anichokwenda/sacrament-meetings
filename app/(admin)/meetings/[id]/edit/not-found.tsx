import Link from 'next/link';

export default function EditMeetingNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-zinc-900">Meeting not found</h1>
      <p className="mt-3 text-zinc-600">
        The meeting you are trying to edit does not exist or is no longer available.
      </p>
      <Link
        href="/meetings"
        className="mt-6 inline-flex rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        Back to meetings
      </Link>
    </div>
  );
}
