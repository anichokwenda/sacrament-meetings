import { beforeEach, describe, expect, it, vi } from 'vitest';
import { updateMeeting as saveMeeting } from '@/lib/meetings-db';
import { initialMeetingFormState } from '@/lib/meeting-form-state';
import { updateMeeting } from './actions';

vi.mock('@/auth', () => ({
  auth: vi.fn(async () => true),
}));

vi.mock('@/lib/meetings-db', () => ({
  createMeeting: vi.fn(),
  deleteMeeting: vi.fn(),
  updateMeeting: vi.fn(),
}));

function createMeetingFormData() {
  const formData = new FormData();
  const values: Record<string, string> = {
    date: '2026-06-07',
    meetingType: 'regular',
    presiding: 'Bishop Smith',
    conducting: 'Brother Jones',
    announcements: '',
    openingHymnNumber: '1',
    openingHymnTitle: 'The Morning Breaks',
    openingPrayer: 'Sister Brown',
    wardBusiness: '',
    sacramentHymnNumber: '2',
    sacramentHymnTitle: 'The Spirit of God',
    speakers: '',
    closingHymnNumber: '3',
    closingHymnTitle: 'Now Let Us Rejoice',
    closingPrayer: 'Brother White',
  };

  for (const [name, value] of Object.entries(values)) {
    formData.set(name, value);
  }

  return formData;
}

describe('updateMeeting action', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns a date field error when the chosen date is already in use', async () => {
    vi.mocked(saveMeeting).mockRejectedValue(
      Object.assign(new Error('duplicate key'), {
        code: '23505',
        constraint: 'meetings_date_key',
      })
    );
    const formData = createMeetingFormData();

    const result = await updateMeeting('1', initialMeetingFormState, formData);

    expect(result).toMatchObject({
      message: 'Please choose a different date.',
      errors: { date: ['A meeting is already scheduled for this date.'] },
      values: { date: '2026-06-07' },
    });
  });
});
