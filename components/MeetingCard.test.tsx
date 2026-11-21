import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import MeetingCard from './MeetingCard';
import type { SacramentMeeting } from '@/lib/types';

vi.mock('next/link', () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('@/lib/actions', () => ({
  deleteMeeting: '/delete-meeting',
}));

const meeting: SacramentMeeting = {
  id: 1,
  date: '2025-01-05',
  meetingType: 'regular',
  presiding: 'Jordan Smith',
  conducting: 'Alex Jones',
  announcements: [],
  openingHymn: { number: 1, title: 'The Morning Breaks' },
  openingPrayer: 'Taylor Reed',
  wardBusiness: [],
  stakeBusiness: false,
  sacramentHymn: { number: 2, title: 'The Spirit of God' },
  speakers: [],
  closingHymn: { number: 3, title: 'Now Let Us Rejoice' },
  closingPrayer: 'Morgan Lee',
};

describe('MeetingCard', () => {
  it('gives the delete button a meeting-specific accessible name', () => {
    const markup = renderToStaticMarkup(<MeetingCard meeting={meeting} />);

    expect(markup).toContain(
      `aria-label="Delete meeting led by ${meeting.presiding} on ${meeting.date}"`
    );
  });
});
