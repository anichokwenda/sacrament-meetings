export type MeetingFormField =
  | 'date'
  | 'meetingType'
  | 'presiding'
  | 'conducting'
  | 'announcements'
  | 'openingHymnNumber'
  | 'openingHymnTitle'
  | 'openingPrayer'
  | 'wardBusiness'
  | 'stakeBusiness'
  | 'sacramentHymnNumber'
  | 'sacramentHymnTitle'
  | 'speakers'
  | 'closingHymnNumber'
  | 'closingHymnTitle'
  | 'closingPrayer';

export type MeetingFormState = {
  message: string | null;
  errors: Partial<Record<MeetingFormField, string[]>>;
  values?: Record<MeetingFormField, string>;
};

export const initialMeetingFormState: MeetingFormState = {
  message: null,
  errors: {},
};
