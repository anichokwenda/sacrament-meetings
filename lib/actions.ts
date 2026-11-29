'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  createMeeting as insertMeeting,
  deleteMeeting as removeMeeting,
  updateMeeting as saveMeeting,
} from '@/lib/meetings-db';
import type { MeetingFormState } from '@/lib/meeting-form-state';
import { auth } from '@/auth';

const meetingTypes = ['testimony', 'regular', 'stake', 'general'] as const;
const hymnNumber = z
  .string()
  .regex(/^[1-9]\d*$/, 'Enter a positive hymn number.')
  .transform(Number);
const hymnTitle = z.string().trim().min(1, 'Enter a hymn title.');

const MeetingFormSchema = z
  .object({
    date: z.iso.date({ error: 'Enter a valid meeting date.' }),
    meetingType: z.enum(meetingTypes),
    presiding: z.string().trim().min(1, 'Enter who is presiding.').max(200),
    conducting: z.string().trim().min(1, 'Enter who is conducting.').max(200),
    announcements: z.string().max(4000),
    openingHymnNumber: hymnNumber,
    openingHymnTitle: hymnTitle,
    openingPrayer: z.string().trim().min(1, 'Enter the opening prayer.').max(200),
    wardBusiness: z.string().max(4000),
    stakeBusiness: z.enum(['true', 'false']).transform((value) => value === 'true'),
    sacramentHymnNumber: hymnNumber,
    sacramentHymnTitle: hymnTitle,
    speakers: z.string().max(10000).transform((value, context) => {
      const entries = value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const parsedEntries: {
        name: string;
        topic: string;
        type: 'speaker' | 'musical-number';
      }[] = [];
      for (const [index, entry] of entries.entries()) {
        const parts = entry.split('|').map((part) => part.trim());
        const [name, topic = '', rawType, ...extra] = parts;

        if (!name || extra.length > 0) {
          context.addIssue({
            code: 'custom',
            message: `Speaker line ${index + 1} must use "name", "name | topic", "name | topic | speaker", or "name | topic | musical-number".`,
          });
          return z.NEVER;
        }

        const normalizedType = rawType?.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
        let type: 'speaker' | 'musical-number';

        if (
          normalizedType === undefined ||
          normalizedType === '' ||
          normalizedType === 'speaker' ||
          normalizedType === 'talk'
        ) {
          type = 'speaker';
        } else if (
          normalizedType === 'musical number' ||
          normalizedType === 'musical-number' ||
          normalizedType === 'musical' ||
          normalizedType === 'music' ||
          normalizedType === 'hymn'
        ) {
          type = 'musical-number';
        } else {
          context.addIssue({
            code: 'custom',
            message: `Speaker line ${index + 1} has an unknown item type. Use "speaker" or "musical-number".`,
          });
          return z.NEVER;
        }

        parsedEntries.push({ name, topic, type });
      }

      return parsedEntries;
    }),
    closingHymnNumber: hymnNumber,
    closingHymnTitle: hymnTitle,
    closingPrayer: z.string().trim().min(1, 'Enter the closing prayer.').max(200),
  })
  .transform((values) => ({
    date: values.date,
    meetingType: values.meetingType,
    presiding: values.presiding,
    conducting: values.conducting,
    announcements: values.announcements
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    openingHymn: {
      number: values.openingHymnNumber,
      title: values.openingHymnTitle,
    },
    openingPrayer: values.openingPrayer,
    wardBusiness: values.wardBusiness
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((description) => ({ description })),
    stakeBusiness: values.stakeBusiness,
    sacramentHymn: {
      number: values.sacramentHymnNumber,
      title: values.sacramentHymnTitle,
    },
    speakers: values.speakers,
    closingHymn: {
      number: values.closingHymnNumber,
      title: values.closingHymnTitle,
    },
    closingPrayer: values.closingPrayer,
  }));

const MeetingIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/, 'A valid meeting ID is required.')
  .transform(Number)
  .refine(Number.isSafeInteger, 'A valid meeting ID is required.');

function isMeetingDateConflict(error: unknown): boolean {
  return (
    error instanceof Error &&
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'meetings_date_key'
  );
}

function parseMeetingForm(formData: FormData) {
  const parsed = MeetingFormSchema.safeParse({
    date: formData.get('date'),
    meetingType: formData.get('meetingType'),
    presiding: formData.get('presiding'),
    conducting: formData.get('conducting'),
    announcements: formData.get('announcements'),
    openingHymnNumber: formData.get('openingHymnNumber'),
    openingHymnTitle: formData.get('openingHymnTitle'),
    openingPrayer: formData.get('openingPrayer'),
    wardBusiness: formData.get('wardBusiness'),
    stakeBusiness: formData.has('stakeBusiness') ? 'true' : 'false',
    sacramentHymnNumber: formData.get('sacramentHymnNumber'),
    sacramentHymnTitle: formData.get('sacramentHymnTitle'),
    speakers: formData.get('speakers'),
    closingHymnNumber: formData.get('closingHymnNumber'),
    closingHymnTitle: formData.get('closingHymnTitle'),
    closingPrayer: formData.get('closingPrayer'),
  });

  return parsed;
}

function getMeetingFormValues(
  formData: FormData
): Record<keyof z.input<typeof MeetingFormSchema>, string> {
  return {
    date: String(formData.get('date') ?? ''),
    meetingType: String(formData.get('meetingType') ?? ''),
    presiding: String(formData.get('presiding') ?? ''),
    conducting: String(formData.get('conducting') ?? ''),
    announcements: String(formData.get('announcements') ?? ''),
    openingHymnNumber: String(formData.get('openingHymnNumber') ?? ''),
    openingHymnTitle: String(formData.get('openingHymnTitle') ?? ''),
    openingPrayer: String(formData.get('openingPrayer') ?? ''),
    wardBusiness: String(formData.get('wardBusiness') ?? ''),
    stakeBusiness: formData.has('stakeBusiness') ? 'true' : 'false',
    sacramentHymnNumber: String(formData.get('sacramentHymnNumber') ?? ''),
    sacramentHymnTitle: String(formData.get('sacramentHymnTitle') ?? ''),
    speakers: String(formData.get('speakers') ?? ''),
    closingHymnNumber: String(formData.get('closingHymnNumber') ?? ''),
    closingHymnTitle: String(formData.get('closingHymnTitle') ?? ''),
    closingPrayer: String(formData.get('closingPrayer') ?? ''),
  };
}

export async function createMeeting(
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  if (!(await auth())) {
    throw new Error('You must sign in to create a meeting.');
  }

  const parsed = parseMeetingForm(formData);
  if (!parsed.success) {
    return {
      message: 'Please correct the highlighted fields.',
      errors: parsed.error.flatten().fieldErrors,
      values: getMeetingFormValues(formData),
    };
  }

  try {
    await insertMeeting(parsed.data);
  } catch (error) {
    if (isMeetingDateConflict(error)) {
      return {
        message: 'Please choose a different date.',
        errors: { date: ['A meeting is already scheduled for this date.'] },
        values: getMeetingFormValues(formData),
      };
    }

    console.error('Failed to create meeting:', error);
    throw new Error('Unable to create the meeting right now. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function updateMeeting(
  id: string,
  _prevState: MeetingFormState,
  formData: FormData
): Promise<MeetingFormState> {
  if (!(await auth())) {
    throw new Error('You must sign in to update a meeting.');
  }

  const parsedId = MeetingIdSchema.safeParse(id);
  if (!parsedId.success) {
    return {
      message: 'The meeting ID is invalid. Return to the meetings list and try again.',
      errors: {},
    };
  }

  const parsed = parseMeetingForm(formData);
  if (!parsed.success) {
    return {
      message: 'Please correct the highlighted fields.',
      errors: parsed.error.flatten().fieldErrors,
      values: getMeetingFormValues(formData),
    };
  }

  try {
    const updated = await saveMeeting(parsedId.data, parsed.data);
    if (!updated) {
      throw new Error(`Meeting ${parsedId.data} was not found.`);
    }
  } catch (error) {
    if (isMeetingDateConflict(error)) {
      return {
        message: 'Please choose a different date.',
        errors: { date: ['A meeting is already scheduled for this date.'] },
        values: getMeetingFormValues(formData),
      };
    }

    console.error(`Failed to update meeting ${parsedId.data}:`, error);
    throw new Error('Unable to save the meeting right now. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}

export async function deleteMeeting(formData: FormData) {
  if (!(await auth())) {
    throw new Error('You must sign in to delete a meeting.');
  }

  const parsedId = MeetingIdSchema.safeParse(formData.get('id'));
  if (!parsedId.success) {
    throw new Error('Invalid meeting ID.');
  }

  try {
    const deleted = await removeMeeting(parsedId.data);
    if (!deleted) {
      throw new Error(`Meeting ${parsedId.data} was not found.`);
    }
  } catch (error) {
    console.error(`Failed to delete meeting ${parsedId.data}:`, error);
    throw new Error('Unable to delete the meeting right now. Please try again.');
  }

  revalidatePath('/meetings');
  redirect('/meetings');
}
