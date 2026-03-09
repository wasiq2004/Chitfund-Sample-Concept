
export type DurationUnit = 'Days' | 'Months';

export interface ChitPlan {
  id: string;
  name: string;
  totalAmount: number;
  durationValue: number;
  durationUnit: DurationUnit;
  monthlyDue: number;
  enrolledUsers: number;
  status: 'Active' | 'Inactive';
  description?: string;
}

export interface User {
  id: string;
  fullName: string;
  mobile: string;
  email?: string;
  address?: string;
  categoryId: string;
  enrollmentDate: string;
  paymentStatus: 'Paid' | 'Unpaid';
}

export interface Campaign {
  id: string;
  date: string;
  targetCategory: string;
  messageSnippet: string;
  status: 'Sent' | 'Failed' | 'Scheduled';
  recipientsCount: number;
}
