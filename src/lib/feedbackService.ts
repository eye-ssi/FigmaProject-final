import { logActivity } from './activityService';

export interface CustomerInquiry {
  id: string;
  customer: string;
  product?: string;
  message: string;
  date: string;
  status: 'Open' | 'Replied';
  replyText?: string;
  repliedAt?: string;
  repliedBy?: string;
}

export interface CustomerReview {
  id: string;
  customer: string;
  product: string;
  rating: number;
  comment: string;
  date: string;
}

const INQUIRIES_KEY = 'strand_inquiries';
const REVIEWS_KEY = 'strand_reviews';

const DEFAULT_INQUIRIES: CustomerInquiry[] = [
  {
    id: 'inq-1',
    customer: 'Sofia Reyes',
    product: 'Argan Repair Shampoo',
    message: 'Is this safe for color-treated hair?',
    date: new Date().toISOString().split('T')[0],
    status: 'Open',
  },
  {
    id: 'inq-2',
    customer: 'Marco Villanueva',
    product: 'Rosemary Growth Oil',
    message: 'How many times a week should I apply this to my scalp?',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    status: 'Open',
  },
  {
    id: 'inq-3',
    customer: 'Camille Santos',
    message: 'Do you offer same-day delivery within Metro Manila?',
    date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    status: 'Replied',
    replyText: 'Yes! Select Lalamove at checkout for same-day Metro Manila delivery.',
    repliedAt: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    repliedBy: 'Owner',
  },
];

const DEFAULT_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    customer: 'Bea Alonzo',
    product: 'Olaplex No. 3 Hair Perfector',
    rating: 5,
    comment: 'My bleached hair feels noticeably stronger after just two uses.',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
  },
  {
    id: 'rev-2',
    customer: 'Miguel Tan',
    product: 'Matte Styling Clay',
    rating: 4,
    comment: 'Great hold without making my hair greasy.',
    date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0],
  },
];

export function getInquiries(): CustomerInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (!raw) {
      localStorage.setItem(INQUIRIES_KEY, JSON.stringify(DEFAULT_INQUIRIES));
      return DEFAULT_INQUIRIES;
    }
    return JSON.parse(raw) as CustomerInquiry[];
  } catch {
    return DEFAULT_INQUIRIES;
  }
}

export function replyToInquiry(
  id: string,
  replyText: string,
  repliedBy: string
): CustomerInquiry[] {
  const list = getInquiries();
  const today = new Date().toISOString().split('T')[0];
  const updated = list.map((inq) =>
    inq.id === id
      ? {
          ...inq,
          status: 'Replied' as const,
          replyText: replyText.trim(),
          repliedAt: today,
          repliedBy,
        }
      : inq
  );
  localStorage.setItem(INQUIRIES_KEY, JSON.stringify(updated));
  logActivity({
    module: 'Customer Feedback',
    action: `Replied to inquiry ${id}`,
    result: 'Success',
    person: repliedBy,
  });
  return updated;
}

export function getOpenInquiriesCount(): number {
  return getInquiries().filter((i) => i.status === 'Open').length;
}

export function getReviews(): CustomerReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(DEFAULT_REVIEWS));
      return DEFAULT_REVIEWS;
    }
    return JSON.parse(raw) as CustomerReview[];
  } catch {
    return DEFAULT_REVIEWS;
  }
}
