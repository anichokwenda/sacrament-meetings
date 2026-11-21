'use client';

import type { MeetingInput } from '@/lib/meetings-db';
import {
  initialMeetingFormState,
  type MeetingFormField,
} from '@/lib/meeting-form-state';
import type { MeetingType } from '@/lib/types';
import Link from 'next/link';
import { useActionState } from 'react';
import type { MeetingFormState } from '@/lib/meeting-form-state';

type MeetingFormAction = (
  previousState: MeetingFormState,
  formData: FormData
) => Promise<MeetingFormState>;

const inputClass =
  'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

function Field({
  label,
  name,
  defaultValue,
  error,
  type = 'text',
  required = false,
}: {
  label: string;
  name: MeetingFormField;
  defaultValue: string | number;
  error?: string[];
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={name}
        className="block text-sm font-medium text-zinc-700"
      >
        {label}
      </label>
      <input
        id={name}
        className={inputClass}
        type={type}
        name={name}
        defaultValue={defaultValue}
        required={required}
        aria-invalid={Boolean(error?.length)}
        aria-describedby={`${name}-error`}
      />
      <div id={`${name}-error`} aria-live="polite" aria-atomic="true">
        {error?.map((message) => (
          <p key={message} className="text-sm text-red-700">
            {message}
          </p>
        ))}
      </div>
    </div>
  );
}

function TextAreaField({
  label,
  name,
  defaultValue,
  help,
  error,
  rows = 3,
}: {
  label: string;
  name: MeetingFormField;
  defaultValue: string;
  help: string;
  error?: string[];
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={name}
        className="block text-sm font-medium text-zinc-700"
      >
        {label}
      </label>
      <textarea
        className={inputClass}
        id={name}
        name={name}
        defaultValue={defaultValue}
        rows={rows}
        aria-describedby={`${name}-help ${name}-error`}
      />
      <span id={`${name}-help`} className="block text-xs font-normal text-zinc-500">
        {help}
      </span>
      <div id={`${name}-error`} aria-live="polite" aria-atomic="true">
        {error?.map((message) => (
          <p key={message} className="text-sm text-red-700">
            {message}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function MeetingForm({
  action,
  meeting,
  submitLabel,
}: {
  action: MeetingFormAction;
  meeting?: MeetingInput;
  submitLabel: string;
}) {
  const [state, formAction, isPending] = useActionState(
    action,
    initialMeetingFormState
  );
  const hymn = (name: 'openingHymn' | 'sacramentHymn' | 'closingHymn') =>
    meeting?.[name] ?? { number: 1, title: '' };
  const openingHymn = hymn('openingHymn');
  const sacramentHymn = hymn('sacramentHymn');
  const closingHymn = hymn('closingHymn');
  const value = (name: MeetingFormField, fallback: string | number) =>
    state.values?.[name] ?? String(fallback);

  return (
    <form
      key={state.values ? JSON.stringify(state.values) : 'initial'}
      action={formAction}
      className="space-y-6"
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Meeting date"
          name="date"
          type="date"
          defaultValue={value('date', meeting?.date ?? '')}
          error={state.errors.date}
          required
        />
        <div className="space-y-1.5">
          <label
            htmlFor="meetingType"
            className="block text-sm font-medium text-zinc-700"
          >
            Meeting type
          </label>
          <select
            id="meetingType"
            className={inputClass}
            name="meetingType"
            defaultValue={value('meetingType', meeting?.meetingType ?? 'regular')}
            required
            aria-invalid={Boolean(state.errors.meetingType?.length)}
            aria-describedby="meetingType-error"
          >
            {(['regular', 'testimony', 'stake', 'general'] satisfies MeetingType[]).map(
              (type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ),
            )}
          </select>
          <div id="meetingType-error" aria-live="polite" aria-atomic="true">
            {state.errors.meetingType?.map((message) => (
              <p key={message} className="text-sm text-red-700">
                {message}
              </p>
            ))}
          </div>
        </div>
        <Field
          label="Presiding"
          name="presiding"
          defaultValue={value('presiding', meeting?.presiding ?? '')}
          error={state.errors.presiding}
          required
        />
        <Field
          label="Conducting"
          name="conducting"
          defaultValue={value('conducting', meeting?.conducting ?? '')}
          error={state.errors.conducting}
          required
        />
      </div>

      <TextAreaField
        label="Announcements"
        name="announcements"
        defaultValue={value('announcements', meeting?.announcements?.join('\n') ?? '')}
        help="Enter one announcement per line."
        error={state.errors.announcements}
      />

      <section className="space-y-4 rounded-lg border border-zinc-200 p-4">
        <h2 className="font-semibold text-zinc-900">Opening</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Opening hymn number"
            name="openingHymnNumber"
            type="number"
            defaultValue={value('openingHymnNumber', openingHymn.number)}
            error={state.errors.openingHymnNumber}
            required
          />
          <Field
            label="Opening hymn title"
            name="openingHymnTitle"
            defaultValue={value('openingHymnTitle', openingHymn.title)}
            error={state.errors.openingHymnTitle}
            required
          />
          <Field
            label="Opening prayer"
            name="openingPrayer"
            defaultValue={value('openingPrayer', meeting?.openingPrayer ?? '')}
            error={state.errors.openingPrayer}
            required
          />
        </div>
      </section>

      <TextAreaField
        label="Ward business"
        name="wardBusiness"
        defaultValue={value('wardBusiness', meeting?.wardBusiness.map((item) => item.description).join('\n') ?? '')}
        help="Enter one ward business item per line."
        error={state.errors.wardBusiness}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="stakeBusiness"
          className="flex items-center gap-2 text-sm font-medium text-zinc-700"
        >
        <input
          id="stakeBusiness"
          type="checkbox"
          name="stakeBusiness"
          className="size-4 rounded border-zinc-300 accent-zinc-900"
          defaultChecked={value('stakeBusiness', meeting?.stakeBusiness ? 'true' : 'false') === 'true'}
          aria-invalid={Boolean(state.errors.stakeBusiness?.length)}
          aria-describedby="stakeBusiness-error"
        />
        Stake business is included
        </label>
        <div id="stakeBusiness-error" aria-live="polite" aria-atomic="true">
          {state.errors.stakeBusiness?.map((message) => (
            <p key={message} className="text-sm text-red-700">
              {message}
            </p>
          ))}
        </div>
      </div>

      <section className="space-y-4 rounded-lg border border-zinc-200 p-4">
        <h2 className="font-semibold text-zinc-900">Sacrament</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Sacrament hymn number"
            name="sacramentHymnNumber"
            type="number"
            defaultValue={value('sacramentHymnNumber', sacramentHymn.number)}
            error={state.errors.sacramentHymnNumber}
            required
          />
          <Field
            label="Sacrament hymn title"
            name="sacramentHymnTitle"
            defaultValue={value('sacramentHymnTitle', sacramentHymn.title)}
            error={state.errors.sacramentHymnTitle}
            required
          />
        </div>
      </section>

      <TextAreaField
        label="Speakers and musical numbers"
        name="speakers"
        defaultValue={value(
          'speakers',
          meeting?.speakers
            .map((speaker) => `${speaker.name} | ${speaker.topic} | ${speaker.type}`)
            .join('\n') ?? ''
        )}
        help='Enter each item on a line: "name", "name | topic", or "name | topic | speaker/musical-number".'
        error={state.errors.speakers}
        rows={5}
      />

      <section className="space-y-4 rounded-lg border border-zinc-200 p-4">
        <h2 className="font-semibold text-zinc-900">Closing</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Closing hymn number"
            name="closingHymnNumber"
            type="number"
            defaultValue={value('closingHymnNumber', closingHymn.number)}
            error={state.errors.closingHymnNumber}
            required
          />
          <Field
            label="Closing hymn title"
            name="closingHymnTitle"
            defaultValue={value('closingHymnTitle', closingHymn.title)}
            error={state.errors.closingHymnTitle}
            required
          />
          <Field
            label="Closing prayer"
            name="closingPrayer"
            defaultValue={value('closingPrayer', meeting?.closingPrayer ?? '')}
            error={state.errors.closingPrayer}
            required
          />
        </div>
      </section>

      {state.message ? (
        <p role="status" className="text-sm font-medium text-red-700">
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {isPending ? 'Saving…' : submitLabel}
        </button>
        <Link
          href="/meetings"
          className="rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
